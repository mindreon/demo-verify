import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Breadcrumb, Select, Input, Upload, Image, Spin, Empty, Badge, Tooltip, message, Tabs } from 'antd';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
    SendOutlined,
    PictureOutlined,
    HistoryOutlined,
    ExpandOutlined,
    CompressOutlined,
    DeleteOutlined,
    PlusOutlined,
    RobotOutlined,
    UserOutlined,
    SettingOutlined,
    CloseOutlined,
    MessageOutlined,
    FileImageOutlined,
    CodeOutlined,
} from '@ant-design/icons';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { getInferenceService, getInferenceSessions } from '../data/mockInference';
import type { InferenceService, InferenceSession, InferenceMessage } from '../types/inferenceTypes';
import InferenceResultsPanel from '../components/features/InferenceResultsPanel';

const MonacoEditor = React.lazy(() => import('react-monaco-editor'));

// ----------------------------------------------------------------------
// Common Components
// ----------------------------------------------------------------------

interface PlaygroundHeaderProps {
    service: InferenceService;
    selectedVersion: string;
    onVersionChange: (val: string) => void;
    authType: string;
    onAuthTypeChange: (val: string) => void;
    extra?: React.ReactNode;
    showHistoryToggle?: boolean;
    showHistory?: boolean;
    onToggleHistory?: () => void;
    isFullscreen?: boolean;
    onToggleFullscreen?: () => void;
}

const PlaygroundHeader: React.FC<PlaygroundHeaderProps> = ({
    service,
    selectedVersion,
    onVersionChange,
    authType,
    onAuthTypeChange,
    extra,
    showHistoryToggle,
    showHistory,
    onToggleHistory,
    isFullscreen,
    onToggleFullscreen,
}) => {
    return (
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0 shadow-sm z-10">
            <div className="flex items-center gap-4">
                {showHistoryToggle && (
                    <ButtonPro
                        type="text"
                        icon={showHistory ? <CloseOutlined /> : <HistoryOutlined />}
                        onClick={onToggleHistory}
                    >
                        {showHistory ? '' : '历史'}
                    </ButtonPro>
                )}

                {showHistoryToggle && <div className="h-4 w-px bg-gray-200" />}

                {/* Version Selector */}
                <div className="flex items-center gap-2">
                    <span className="text-gray-500 text-sm">版本:</span>
                    <Select
                        value={selectedVersion}
                        onChange={onVersionChange}
                        className="w-40"
                        size="small"
                        options={[
                            {
                                value: 'default',
                                label: (
                                    <span className="flex items-center gap-2">
                                        <Badge status="processing" />
                                        默认 ({service.name})
                                    </span>
                                ),
                            },
                            ...service.versions.map(v => ({
                                value: v.id,
                                label: (
                                    <span className="flex items-center gap-2">
                                        <Badge status={v.status === 'Running' ? 'success' : 'default'} />
                                        {v.name}
                                    </span>
                                ),
                            }))
                        ]}
                    />
                </div>

                {/* Auth/API Key Selector */}
                <div className="flex items-center gap-2">
                    <span className="text-gray-500 text-sm">认证:</span>
                    <Select
                        value={authType}
                        onChange={onAuthTypeChange}
                        className="w-32"
                        size="small"
                        options={[
                            { label: 'None (Public)', value: 'none' },
                            { label: 'API Key', value: 'apiKey' },
                            { label: 'OAuth 2.0', value: 'oauth' },
                        ]}
                    />
                </div>
            </div>

            <div className="flex items-center gap-2">
                {extra}
            </div>
        </div>
    );
};



// ----------------------------------------------------------------------
// Generic History Sidebar for Non-Chat
// ----------------------------------------------------------------------

interface InferenceHistoryItem {
    id: string; // request_id
    timestamp: string;
    input: any; // Image URL or Text Input
    output: any; // Detections, Classifications, or JSON response
    type: 'object-detection' | 'image-classification' | 'custom';
}

const GenericHistorySidebar: React.FC<{
    items: InferenceHistoryItem[];
    selectedId: string | null;
    onSelect: (item: InferenceHistoryItem) => void;
    onNew: () => void;
    onDelete: (id: string) => void;
}> = ({ items, selectedId, onSelect, onNew, onDelete }) => {
    return (
        <div className="h-full flex flex-col bg-gray-50">
            <div className="p-4 border-b border-gray-200">
                <ButtonPro type="primary" icon={<PlusOutlined />} className="w-full" onClick={onNew}>
                    新建会话
                </ButtonPro>
            </div>

            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                {items.length === 0 ? (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无历史会话" />
                ) : (
                    <div className="space-y-1">
                        {items.map((item, index) => {
                            const count = Array.isArray(item.output) ? item.output.length : 1;
                            return (
                                <div
                                    key={item.id}
                                    className={`p-3 rounded-lg cursor-pointer group transition-all ${selectedId === item.id
                                        ? 'bg-blue-100 border border-blue-300'
                                        : 'bg-white border border-transparent hover:border-gray-200 hover:shadow-sm'
                                        }`}
                                    onClick={() => onSelect(item)}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-gray-800 truncate text-sm">
                                                会话 {items.length - index}
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1">
                                                {count} 条消息
                                            </div>
                                        </div>
                                        <Tooltip title="删除">
                                            <ButtonPro
                                                type="text"
                                                size="small"
                                                icon={<DeleteOutlined />}
                                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDelete(item.id);
                                                }}
                                            />
                                        </Tooltip>
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1">
                                        {item.timestamp}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------
// 目标检测 Playground
// ----------------------------------------------------------------------
const ObjectDetectionPlayground: React.FC<{
    service: InferenceService;
}> = ({ service }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [detections, setDetections] = useState<any[]>([]);
    const [showHistory, setShowHistory] = useState(true);

    // History State
    const [history, setHistory] = useState<InferenceHistoryItem[]>([]);
    const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);

    // Config State
    const [selectedVersion, setSelectedVersion] = useState('default');
    const [authType, setAuthType] = useState('apiKey');

    const handleImageUpload = (info: any) => {
        const url = URL.createObjectURL(info.file);
        analyzeImage(url);
    };

    const analyzeImage = (_url: string) => {
        setImageUrl(_url);
        setDetections([]);
        setIsAnalyzing(true);
        // 模拟分析过程
        setTimeout(() => {
            const mockDetections = [
                { label: 'person', score: 0.95, box: [100, 50, 200, 400] }, // x, y, w, h
                { label: 'bicycle', score: 0.88, box: [300, 200, 150, 150] },
                { label: 'dog', score: 0.92, box: [50, 300, 100, 100] },
            ];
            setDetections(mockDetections);
            setIsAnalyzing(false);
            message.success('检测完成');

            // Add to History
            const newId = `req-${Date.now()}`;
            const newItem: InferenceHistoryItem = {
                id: newId,
                timestamp: new Date().toLocaleTimeString(),
                input: _url,
                output: mockDetections,
                type: 'object-detection'
            };
            setHistory(prev => [newItem, ...prev]);
            setCurrentHistoryId(newId);
        }, 1500);
    };

    const handleSelectHistory = (item: InferenceHistoryItem) => {
        setCurrentHistoryId(item.id);
        setImageUrl(item.input);
        setDetections(item.output);
    };

    const handleDeleteHistory = (id: string) => {
        setHistory(prev => prev.filter(i => i.id !== id));
        if (currentHistoryId === id) {
            setCurrentHistoryId(null);
            setImageUrl(null);
            setDetections([]);
        }
    };

    const handleNewSession = () => {
        setCurrentHistoryId(null);
        setImageUrl(null);
        setDetections([]);
        setIsAnalyzing(false);
    };

    return (
        <div className="h-full flex overflow-hidden">
            {/* 左侧：历史记录 */}
            {showHistory && (
                <div className="w-72 border-r border-gray-200 shrink-0 flex flex-col overflow-hidden">
                    <GenericHistorySidebar
                        items={history}
                        selectedId={currentHistoryId}
                        onSelect={handleSelectHistory}
                        onNew={handleNewSession}
                        onDelete={handleDeleteHistory}
                    />
                </div>
            )}

            <div className="flex-1 flex flex-col bg-gray-50 h-full overflow-hidden">
                <PlaygroundHeader
                    service={service}
                    selectedVersion={selectedVersion}
                    onVersionChange={setSelectedVersion}
                    authType={authType}
                    onAuthTypeChange={setAuthType}
                    showHistoryToggle={true}
                    showHistory={showHistory}
                    onToggleHistory={() => setShowHistory(!showHistory)}
                    extra={
                        <>
                            <Upload
                                showUploadList={false}
                                beforeUpload={() => false}
                                onChange={handleImageUpload}
                                accept="image/*"
                            >
                                <ButtonPro type="primary" icon={<PictureOutlined />}>
                                    上传图片
                                </ButtonPro>
                            </Upload>
                            <div className="h-4 w-px bg-gray-200 mx-2 inline-block align-middle" />
                            <ButtonPro type="text" icon={<SettingOutlined />} />
                        </>
                    }
                />

                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    <div className="max-w-6xl mx-auto w-full space-y-6">
                        <div className="flex flex-col gap-6">
                            {/* 上方：图片显示区域 */}
                            <div className="bg-gray-100 rounded-xl border border-gray-200 min-h-[360px] flex items-center justify-center relative overflow-hidden shadow-inner">
                                {imageUrl ? (
                                    <div className="relative">
                                        <img src={imageUrl} alt="Analysis Target" className="max-w-full max-h-[600px] object-contain" />
                                        {/* 渲染检测框 */}
                                        {!isAnalyzing && detections.map((d, i) => (
                                            <div
                                                key={i}
                                                className="absolute border-2 border-red-500 bg-red-500/10 hover:bg-red-500/20 transition-colors cursor-pointer"
                                                style={{
                                                    left: d.box[0] / 2 + 'px', // 这里只是简单的模拟坐标映射，实际需要根据图片真实尺寸比例缩放
                                                    top: d.box[1] / 2 + 'px',
                                                    width: d.box[2] + 'px',
                                                    height: d.box[3] + 'px',
                                                }}
                                            >
                                                <div className="absolute -top-6 left-0 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded shadow-sm">
                                                    {d.label} {Math.round(d.score * 100)}%
                                                </div>
                                            </div>
                                        ))}
                                        {isAnalyzing && (
                                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center backdrop-blur-sm">
                                                <Spin tip="正在分析..." size="large" />
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <FileImageOutlined className="text-6xl mb-4 text-gray-300" />
                                        <div className="text-lg">暂无图片</div>
                                        <div className="text-sm mt-2">请上传需要检测的图片</div>
                                    </div>
                                )}
                            </div>

                            {/* 下方：结果列表 */}
                            <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col min-h-[260px] shadow-sm">
                                <h3 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
                                    <CodeOutlined className="text-tech-blue" />
                                    JSON 结果
                                </h3>

                                {/* JSON 结果预览 */}
                                <div className="border border-gray-300 rounded-lg overflow-hidden bg-black">
                                    <Suspense fallback={<div className="h-full w-full bg-black" />}>
                                        <MonacoEditor
                                            height="260px"
                                            language="json"
                                            theme="vs-dark"
                                            value={detections.length > 0 ? JSON.stringify(detections, null, 2) : ''}
                                            options={{
                                                readOnly: true,
                                                minimap: { enabled: false },
                                                fontSize: 13,
                                                scrollBeyondLastLine: false,
                                                wordWrap: 'on',
                                                automaticLayout: true,
                                            }}
                                        />
                                    </Suspense>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------
// 图像分类 Playground
// ----------------------------------------------------------------------
const ImageClassificationPlayground: React.FC<{
    service: InferenceService;
}> = ({ service }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [classifications, setClassifications] = useState<any[]>([]);
    const [showHistory, setShowHistory] = useState(true);

    // History State
    const [history, setHistory] = useState<InferenceHistoryItem[]>([]);
    const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);

    // Config State
    const [selectedVersion, setSelectedVersion] = useState('default');
    const [authType, setAuthType] = useState('apiKey');

    const handleImageUpload = (info: any) => {
        const url = URL.createObjectURL(info.file);
        analyzeImage(url);
    };

    const analyzeImage = (_url: string) => {
        setImageUrl(_url);
        setClassifications([]);
        setIsAnalyzing(true);
        setTimeout(() => {
            const mockClassifications = [
                { label: 'Tabby Cat', score: 0.92 },
                { label: 'Tiger Cat', score: 0.85 },
                { label: 'Egyptian Cat', score: 0.15 },
                { label: 'Remote Control', score: 0.02 },
            ];
            setClassifications(mockClassifications);
            setIsAnalyzing(false);
            message.success('分类完成');

            // Add to History
            const newId = `req-${Date.now()}`;
            const newItem: InferenceHistoryItem = {
                id: newId,
                timestamp: new Date().toLocaleTimeString(),
                input: _url,
                output: mockClassifications,
                type: 'image-classification'
            };
            setHistory(prev => [newItem, ...prev]);
            setCurrentHistoryId(newId);
        }, 1500);
    };

    const handleSelectHistory = (item: InferenceHistoryItem) => {
        setCurrentHistoryId(item.id);
        setImageUrl(item.input);
        setClassifications(item.output);
    };

    const handleDeleteHistory = (id: string) => {
        setHistory(prev => prev.filter(i => i.id !== id));
        if (currentHistoryId === id) {
            setCurrentHistoryId(null);
            setImageUrl(null);
            setClassifications([]);
        }
    };

    const handleNewSession = () => {
        setCurrentHistoryId(null);
        setImageUrl(null);
        setClassifications([]);
        setIsAnalyzing(false);
    };

    return (
        <div className="h-full flex overflow-hidden">
            {showHistory && (
                <div className="w-72 border-r border-gray-200 shrink-0 flex flex-col overflow-hidden">
                    <GenericHistorySidebar
                        items={history}
                        selectedId={currentHistoryId}
                        onSelect={handleSelectHistory}
                        onNew={handleNewSession}
                        onDelete={handleDeleteHistory}
                    />
                </div>
            )}

            <div className="flex-1 flex flex-col bg-gray-50 h-full overflow-hidden">
                <PlaygroundHeader
                    service={service}
                    selectedVersion={selectedVersion}
                    onVersionChange={setSelectedVersion}
                    authType={authType}
                    onAuthTypeChange={setAuthType}
                    showHistoryToggle={true}
                    showHistory={showHistory}
                    onToggleHistory={() => setShowHistory(!showHistory)}
                    extra={
                        <>
                            <Upload
                                showUploadList={false}
                                beforeUpload={() => false}
                                onChange={handleImageUpload}
                                accept="image/*"
                            >
                                <ButtonPro type="primary" icon={<PictureOutlined />}>
                                    上传图片
                                </ButtonPro>
                            </Upload>
                            <div className="h-4 w-px bg-gray-200 mx-2 inline-block align-middle" />
                            <ButtonPro type="text" icon={<SettingOutlined />} />
                        </>
                    }
                />

                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    <div className="max-w-6xl mx-auto w-full space-y-6">
                        <div className="flex flex-col gap-6">
                            {/* 上方：图片显示 */}
                            <div className="bg-gray-100 rounded-xl border border-gray-200 min-h-[360px] flex items-center justify-center relative overflow-hidden shadow-inner">
                                {imageUrl ? (
                                    <div className="relative">
                                        <img src={imageUrl} alt="Analysis Target" className="max-w-full max-h-[600px] object-contain" />
                                        {isAnalyzing && (
                                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center backdrop-blur-sm">
                                                <Spin tip="正在分析..." size="large" />
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <FileImageOutlined className="text-6xl mb-4 text-gray-300" />
                                        <div className="text-lg">暂无图片</div>
                                        <div className="text-sm mt-2">请上传需要分类的图片</div>
                                    </div>
                                )}
                            </div>

                            {/* 下方：结果列表 */}
                            <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col min-h-[260px] shadow-sm">
                                <h3 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
                                    <CodeOutlined className="text-tech-blue" />
                                    JSON 结果
                                </h3>

                                <div className="border border-gray-300 rounded-lg overflow-hidden bg-black">
                                    <Suspense fallback={<div className="h-full w-full bg-black" />}>
                                        <MonacoEditor
                                            height="260px"
                                            language="json"
                                            theme="vs-dark"
                                            value={classifications.length > 0 ? JSON.stringify(classifications, null, 2) : ''}
                                            options={{
                                                readOnly: true,
                                                minimap: { enabled: false },
                                                fontSize: 13,
                                                scrollBeyondLastLine: false,
                                                wordWrap: 'on',
                                                automaticLayout: true,
                                            }}
                                        />
                                    </Suspense>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ChatPlayground: React.FC<{
    service: InferenceService;
    sessions: InferenceSession[];
    currentSessionId: string | null;
    messages: InferenceMessage[];
    onSend: (text: string, images: string[]) => void;
    onNewSession: () => void;
    onSelectSession: (s: InferenceSession) => void;
    onDeleteSession: (id: string) => void;
    isLoading: boolean;
    isFullscreen?: boolean;
    onToggleFullscreen?: () => void;
}> = ({
    service, sessions, currentSessionId, messages,
    onSend, onNewSession, onSelectSession, onDeleteSession,
    isLoading, isFullscreen, onToggleFullscreen
}) => {
        const messagesEndRef = useRef<HTMLDivElement>(null);
        const [showHistory, setShowHistory] = useState(true);
        const [inputText, setInputText] = useState('');
        const [uploadedImages, setUploadedImages] = useState<string[]>([]);
        const [selectedVersion, setSelectedVersion] = useState<string>('default');
        const [authType, setAuthType] = useState('apiKey');

        // Auto scroll
        useEffect(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, [messages]);

        const handleSend = () => {
            onSend(inputText, uploadedImages);
            setInputText('');
            setUploadedImages([]);
        };

        const handleImageUpload = (info: any) => {
            const url = URL.createObjectURL(info.file);
            setUploadedImages(prev => [...prev, url]);
        };

        return (
            <div className={`h-full flex ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
                {/* 左侧：历史记录 */}
                {showHistory && (
                    <div className="w-72 border-r border-gray-200 shrink-0 flex flex-col overflow-hidden">
                        <HistorySidebar
                            sessions={sessions}
                            currentSessionId={currentSessionId}
                            onSelect={onSelectSession}
                            onNew={onNewSession}
                            onDelete={onDeleteSession}
                        />
                    </div>
                )}

                {/* 右侧：推理面板 */}
                <div className="flex-1 flex flex-col bg-gray-50 h-full overflow-hidden relative">
                    <PlaygroundHeader
                        service={service}
                        selectedVersion={selectedVersion}
                        onVersionChange={setSelectedVersion}
                        authType={authType}
                        onAuthTypeChange={setAuthType}
                        showHistoryToggle={true}
                        showHistory={showHistory}
                        onToggleHistory={() => setShowHistory(!showHistory)}
                        extra={
                            <>
                                <div className="h-4 w-px bg-gray-200 mx-2" />
                                <ButtonPro type="text" icon={<SettingOutlined />} />
                                {onToggleFullscreen && (
                                    <ButtonPro
                                        type="text"
                                        icon={isFullscreen ? <CompressOutlined /> : <ExpandOutlined />}
                                        onClick={onToggleFullscreen}
                                    >
                                        {isFullscreen ? '退出全屏' : '全屏'}
                                    </ButtonPro>
                                )}
                            </>
                        }
                    />

                    {/* 消息区域 */}
                    <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar">
                        {messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                <RobotOutlined className="text-6xl mb-4 text-gray-300" />
                                <div className="text-lg font-medium text-gray-500 mb-2">开始对话</div>
                                <div className="text-sm">向 {service.name} 发送你的第一条消息</div>
                                <div className="flex gap-2 mt-4">
                                    <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-500">
                                        Version: {selectedVersion}
                                    </span>
                                    <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-500">
                                        Auth: {authType}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="max-w-4xl mx-auto space-y-4">
                                {messages.map((msg, i) => (
                                    <MessageBubble key={i} message={msg} />
                                ))}
                                {isLoading && (
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shrink-0">
                                            <RobotOutlined />
                                        </div>
                                        <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                                            <Spin size="small" />
                                            <span className="ml-2 text-gray-400">正在思考...</span>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>
                        )}
                    </div>

                    {/* 输入区域 */}
                    <div className="border-t border-gray-200 bg-white p-4 shrink-0 z-10 box-border">
                        <div className="max-w-4xl mx-auto">
                            {/* 已上传图片预览 */}
                            {uploadedImages.length > 0 && (
                                <div className="flex gap-2 mb-3 flex-wrap">
                                    {uploadedImages.map((img, i) => (
                                        <div key={i} className="relative group">
                                            <img src={img} alt="" className="w-20 h-20 object-cover rounded-lg border border-gray-200" />
                                            <button
                                                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex gap-3 items-end">
                                {/* 图片上传 */}
                                <Upload
                                    showUploadList={false}
                                    beforeUpload={() => false}
                                    onChange={handleImageUpload}
                                    accept="image/*"
                                >
                                    <ButtonPro
                                        type="text"
                                        icon={<PictureOutlined />}
                                        className="text-gray-400 hover:text-tech-blue"
                                    />
                                </Upload>

                                {/* 输入框 */}
                                <div className="flex-1 relative">
                                    <TextArea
                                        value={inputText}
                                        onChange={(e) => setInputText(e.target.value)}
                                        placeholder="输入消息..."
                                        autoSize={{ minRows: 1, maxRows: 4 }}
                                        className="pr-12 rounded-xl border-gray-300 focus:border-tech-blue resize-none"
                                        onPressEnter={(e) => {
                                            if (!e.shiftKey) {
                                                e.preventDefault();
                                                handleSend();
                                            }
                                        }}
                                    />
                                </div>

                                {/* 发送按钮 */}
                                <ButtonPro
                                    type="primary"
                                    icon={<SendOutlined />}
                                    onClick={handleSend}
                                    disabled={!inputText.trim() && uploadedImages.length === 0}
                                    loading={isLoading}
                                    className="rounded-xl"
                                >
                                    发送
                                </ButtonPro>
                            </div>

                            <div className="text-xs text-gray-400 mt-2 text-center">
                                按 Enter 发送，Shift + Enter 换行
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

const { TextArea } = Input;

// 消息气泡组件
const MessageBubble: React.FC<{ message: InferenceMessage }> = ({ message }) => {
    const isUser = message.role === 'user';

    return (
        <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
            {/* 头像 */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-tech-blue text-white' : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                }`}>
                {isUser ? <UserOutlined /> : <RobotOutlined />}
            </div>

            {/* 消息内容 */}
            <div className={`max-w-[70%] ${isUser ? 'text-right' : ''}`}>
                <div className={`rounded-2xl px-3 py-2 ${isUser
                    ? 'bg-tech-blue text-white rounded-tr-sm'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'
                    }`}>
                    {/* 图片展示 */}
                    {message.images && message.images.length > 0 && (
                        <div className="flex gap-2 mb-2 flex-wrap">
                            {message.images.map((img, i) => (
                                <Image
                                    key={i}
                                    src={img}
                                    width={120}
                                    className="rounded-lg"
                                    preview={{ mask: '预览' }}
                                />
                            ))}
                        </div>
                    )}

                    {/* 文本内容 - 支持代码块渲染 */}
                    <div className="whitespace-pre-wrap text-sm leading-normal">
                        {message.content.split('```').map((part, i) => {
                            if (i % 2 === 1) {
                                const lines = part.split('\n');
                                const lang = lines[0]; // renamed to remove _ prefix or just use it? Actually it was _lang in original code and flagged.
                                const code = lines.slice(1).join('\n');
                                return (
                                    <pre key={i} className={`my-2 p-3 rounded-lg text-xs overflow-x-auto ${isUser ? 'bg-blue-600' : 'bg-gray-900 text-gray-100'
                                        }`}>
                                        <div className="text-[10px] opacity-50 mb-1">{lang}</div>
                                        <code>{code}</code>
                                    </pre>
                                );
                            }
                            return <span key={i}>{part}</span>;
                        })}
                    </div>
                </div>
                <div className={`text-xs text-gray-400 mt-1 ${isUser ? 'text-right' : ''}`}>
                    {message.timestamp.split(' ')[1]}
                </div>
            </div>
        </div>
    );
};

// 历史会话侧边栏
const HistorySidebar: React.FC<{
    sessions: InferenceSession[];
    currentSessionId: string | null;
    onSelect: (session: InferenceSession) => void;
    onNew: () => void;
    onDelete: (sessionId: string) => void;
}> = ({ sessions, currentSessionId, onSelect, onNew, onDelete }) => {
    return (
        <div className="h-full flex flex-col bg-gray-50">
            <div className="p-4 border-b border-gray-200">
                <ButtonPro type="primary" icon={<PlusOutlined />} className="w-full" onClick={onNew}>
                    新建会话
                </ButtonPro>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
                {sessions.length === 0 ? (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无历史会话" />
                ) : (
                    <div className="space-y-1">
                        {sessions.map(session => (
                            <div
                                key={session.id}
                                className={`p-3 rounded-lg cursor-pointer group transition-all ${currentSessionId === session.id
                                    ? 'bg-blue-100 border border-blue-300'
                                    : 'bg-white border border-transparent hover:border-gray-200 hover:shadow-sm'
                                    }`}
                                onClick={() => onSelect(session)}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-gray-800 truncate text-sm">
                                            {session.title}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">
                                            {session.messages.length} 条消息
                                        </div>
                                    </div>
                                    <Tooltip title="删除">
                                        <ButtonPro
                                            type="text"
                                            size="small"
                                            icon={<DeleteOutlined />}
                                            className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDelete(session.id);
                                            }}
                                        />
                                    </Tooltip>
                                </div>
                                <div className="text-xs text-gray-400 mt-1">
                                    {session.updatedAt}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// 推理模式选择
// ModeSelector removed as it's no longer used
/*
const ModeSelector: React.FC<{
    mode: 'chat' | 'completion' | 'image';
    onChange: (mode: 'chat' | 'completion' | 'image') => void;
}> = ({ mode, onChange }) => {
    const modes = [
        { key: 'chat', icon: <MessageOutlined />, label: '对话' },
        { key: 'completion', icon: <CodeOutlined />, label: '补全' },
        { key: 'image', icon: <FileImageOutlined />, label: '图像' },
    ];

    return (
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {modes.map(m => (
                <button
                    key={m.key}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all ${mode === m.key
                        ? 'bg-white text-tech-blue shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                        }`}
                    onClick={() => onChange(m.key as any)}
                >
                    {m.icon}
                    <span>{m.label}</span>
                </button>
            ))}
        </div>
    );
};
*/

// ----------------------------------------------------------------------
// 自定义HTTP调试 Playground
// ----------------------------------------------------------------------
const CustomInferencePlayground: React.FC<{
    service: InferenceService;
}> = ({ service }) => {
    const [contentType, setContentType] = useState('application/json');
    const [inputContent, setInputContent] = useState('{\n  "key": "value"\n}');
    const [responseContent, setResponseContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [httpCode, setHttpCode] = useState<number | null>(null);
    const [durationMs, setDurationMs] = useState<number | null>(null);
    const [selectedVersion, setSelectedVersion] = useState('default');
    const [authType, setAuthType] = useState('apiKey');

    // History State
    const [history, setHistory] = useState<InferenceHistoryItem[]>([]);
    const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
    const [showHistory, setShowHistory] = useState(true);

    const getDefaultInput = (val: string) => {
        if (val === 'application/json') return '{\n  "key": "value"\n}';
        if (val === 'text/plain') return 'Hello World';
        if (val === 'application/xml') return '<root>\n  <key>value</key>\n</root>';
        return '';
    };

    const handleContentTypeChange = (val: string) => {
        setContentType(val);
        setInputContent(getDefaultInput(val));
        setResponseContent('');
    };

    const getLanguage = (type: string) => {
        if (type.includes('json')) return 'json';
        if (type.includes('xml')) return 'xml';
        return 'plaintext';
    };

    const handleSend = () => {
        setIsLoading(true);
        setResponseContent('');
        setHttpCode(null);
        setDurationMs(null);
        const start = performance.now();

        // Mock request
        setTimeout(() => {
            const elapsed = Math.round(performance.now() - start);
            setIsLoading(false);
            let mockRes = '';
            if (contentType === 'application/json') {
                try {
                    const parsed = JSON.parse(inputContent);
                    setHttpCode(200);
                    mockRes = JSON.stringify({
                        status: 'success',
                        message: 'Processed JSON payload',
                        data: parsed,
                        timestamp: new Date().toISOString()
                    }, null, 2);
                } catch (e) {
                    setHttpCode(400);
                    mockRes = JSON.stringify({
                        error: 'Invalid JSON',
                        details: (e as Error).message
                    }, null, 2);
                }
            } else if (contentType === 'text/plain') {
                setHttpCode(200);
                mockRes = `Server received text: "${inputContent}"\nLength: ${inputContent.length}\nProcessed at: ${new Date().toISOString()}`;
            } else if (contentType === 'application/xml') {
                setHttpCode(200);
                mockRes = `<?xml version="1.0" encoding="UTF-8"?>\n<response>\n  <status>success</status>\n  <message>Processed XML payload</message>\n  <timestamp>${new Date().toISOString()}</timestamp>\n</response>`;
            } else {
                setHttpCode(200);
                mockRes = `Received ${contentType} content.`;
            }
            setResponseContent(mockRes);
            setDurationMs(elapsed);

            // Add to History
            const newId = `req-${Date.now()}`;
            const newItem: InferenceHistoryItem = {
                id: newId,
                timestamp: new Date().toLocaleTimeString(),
                input: inputContent,
                output: mockRes,
                type: 'custom'
            };
            setHistory(prev => [newItem, ...prev]);
            setCurrentHistoryId(newId);
        }, 800);
    };

    const handleSelectHistory = (item: InferenceHistoryItem) => {
        setCurrentHistoryId(item.id);
        setInputContent(item.input);
        setResponseContent(item.output);
    };

    const handleDeleteHistory = (id: string) => {
        setHistory(prev => prev.filter(i => i.id !== id));
        if (currentHistoryId === id) {
            setCurrentHistoryId(null);
            setInputContent(getDefaultInput(contentType));
            setResponseContent('');
            setHttpCode(null);
            setDurationMs(null);
        }
    };

    const handleNewSession = () => {
        setCurrentHistoryId(null);
        setInputContent(getDefaultInput(contentType));
        setResponseContent('');
        setHttpCode(null);
        setDurationMs(null);
    };

    return (
        <div className="h-full flex overflow-hidden">
            {showHistory && (
                <div className="w-72 border-r border-gray-200 shrink-0 flex flex-col overflow-hidden">
                    <GenericHistorySidebar
                        items={history}
                        selectedId={currentHistoryId}
                        onSelect={handleSelectHistory}
                        onNew={handleNewSession}
                        onDelete={handleDeleteHistory}
                    />
                </div>
            )}

            <div className="flex-1 flex flex-col bg-gray-100 text-gray-900 h-full overflow-hidden">
                <PlaygroundHeader
                    service={service}
                    selectedVersion={selectedVersion}
                    onVersionChange={setSelectedVersion}
                    authType={authType}
                    onAuthTypeChange={setAuthType}
                    showHistoryToggle={true}
                    showHistory={showHistory}
                    onToggleHistory={() => setShowHistory(!showHistory)}
                    extra={
                        <>
                            <div className="h-4 w-px bg-gray-200 mx-2 inline-block align-middle" />
                            <ButtonPro type="text" icon={<SettingOutlined />} />
                        </>
                    }
                />

                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    <div className="flex flex-col gap-4 max-w-4xl w-full mx-auto h-full">
                        {/* 上方：Request */}
                        <div className="flex flex-col gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between shrink-0">
                                <h3 className="font-medium text-gray-800 flex items-center gap-2">
                                    <SendOutlined className="text-tech-blue" />
                                    请求体
                                </h3>
                                <Select
                                    value={contentType}
                                    onChange={handleContentTypeChange}
                                    size="small"
                                    className="w-40"
                                    options={[
                                        { value: 'application/json', label: 'JSON (application/json)' },
                                        { value: 'text/plain', label: 'Text (text/plain)' },
                                        { value: 'application/xml', label: 'XML (application/xml)' },
                                    ]}
                                />
                            </div>

                            <div className="border border-gray-300 rounded-lg overflow-hidden bg-black">
                                <Suspense fallback={<div className="h-full w-full bg-black" />}>
                                    <MonacoEditor
                                        height="260px"
                                        language={getLanguage(contentType)}
                                        theme="vs-dark"
                                        value={inputContent}
                                        onChange={(value?: string) => setInputContent(value ?? '')}
                                        options={{
                                            minimap: { enabled: false },
                                            fontSize: 14,
                                            scrollBeyondLastLine: false,
                                            wordWrap: 'on',
                                            automaticLayout: true,
                                        }}
                                    />
                                </Suspense>
                            </div>

                            <ButtonPro
                                type="primary"
                                icon={<SendOutlined />}
                                onClick={handleSend}
                                loading={isLoading}
                                className="w-64 h-12 text-base shrink-0"
                            >
                                发送请求
                            </ButtonPro>
                        </div>

                        {/* 下方：Response */}
                        <div className="flex flex-col gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between shrink-0">
                                <h3 className="font-medium text-gray-800 flex items-center gap-2">
                                    <CodeOutlined className="text-green-500" />
                                    响应
                                </h3>
                                <div className="text-xs text-gray-500 flex items-center gap-3">
                                    {httpCode !== null && <span>HTTP {httpCode}</span>}
                                    {durationMs !== null && <span>耗时 {durationMs} ms</span>}
                                    {responseContent && <span>Size {responseContent.length} bytes</span>}
                                </div>
                            </div>

                            <div className="border border-gray-300 rounded-lg overflow-hidden relative bg-black">
                                {isLoading ? (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10 backdrop-blur-sm">
                                        <Spin size="large" tip="Processing..." />
                                    </div>
                                ) : null}

                                <Suspense fallback={<div className="h-full w-full bg-black" />}>
                                    <MonacoEditor
                                        height="260px"
                                        language={contentType === 'application/xml' ? 'xml' : 'json'}
                                        theme="vs-dark"
                                        value={responseContent}
                                        options={{
                                            readOnly: true,
                                            minimap: { enabled: false },
                                            fontSize: 14,
                                            scrollBeyondLastLine: false,
                                            wordWrap: 'on',
                                            automaticLayout: true,
                                        }}
                                    />
                                </Suspense>

                                {!isLoading && !responseContent && (
                                    <div className="absolute inset-0 flex items-center justify-center text-gray-500 pointer-events-none">
                                        Waiting for response...
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// 主组件
const InferencePlaygroundPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // 全屏状态
    const [isFullscreen, setIsFullscreen] = useState(false);

    // ----------------------------------------------------------------------
    // State for Chat Playground
    // ----------------------------------------------------------------------



    // 历史会话
    const [sessions, setSessions] = useState<InferenceSession[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

    // 消息列表
    const [messages, setMessages] = useState<InferenceMessage[]>([]);

    // 加载状态
    const [isLoading, setIsLoading] = useState(false);



    // 获取服务
    const service = getInferenceService(id || '');

    // 初始化
    useEffect(() => {
        if (service) {
            // 加载会话
            // 加载会话
            const serviceSessions = getInferenceSessions(service.id);
            setSessions(serviceSessions);
            // 如果有会话，选择第一个
            if (serviceSessions.length > 0) {
                setCurrentSessionId(serviceSessions[0].id);
                setMessages(serviceSessions[0].messages);
            }
        }
    }, [service]);

    // 滚动到底部
    // useEffect(() => {
    //     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    // }, [messages]);

    // 全屏切换
    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
    };

    // 发送消息
    const handleSend = async (text: string, images: string[]) => {
        if (!text.trim() && images.length === 0) return;

        const userMessage: InferenceMessage = {
            role: 'user',
            content: text,
            timestamp: new Date().toLocaleString(),
            images: images.length > 0 ? [...images] : undefined,
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        // 模拟API调用
        setTimeout(() => {
            const assistantMessage: InferenceMessage = {
                role: 'assistant',
                content: generateMockResponse(text),
                timestamp: new Date().toLocaleString(),
            };
            setMessages(prev => [...prev, assistantMessage]);
            setIsLoading(false);
        }, 1000 + Math.random() * 1000);
    };

    // 生成模拟回复
    const generateMockResponse = (input: string): string => {
        if (input.includes('代码') || input.includes('python') || input.includes('算法')) {
            return `好的，这是一个示例代码：

\`\`\`python
def hello_world():
    print("Hello, World!")
    return "Done"
\`\`\`

这个函数会打印 "Hello, World!" 并返回 "Done"。`;
        }

        return `感谢您的问题！这是来自 ${service?.name || '推理服务'} 的回复。

您询问的内容是：${input.substring(0, 50)}${input.length > 50 ? '...' : ''}

这是一个模拟的推理响应，实际使用时会调用真实的模型API。`;
    };

    // 新建会话
    const handleNewSession = () => {
        const newSession: InferenceSession = {
            id: `session-${Date.now()}`,
            serviceId: id || '',
            mode: 'chat',
            title: '新会话',
            messages: [],
            createdAt: new Date().toLocaleString(),
            updatedAt: new Date().toLocaleString(),
        };
        setSessions(prev => [newSession, ...prev]);
        setCurrentSessionId(newSession.id);
        setMessages([]);
    };

    // 选择会话
    const handleSelectSession = (session: InferenceSession) => {
        setCurrentSessionId(session.id);
        setMessages(session.messages);
    };

    // 删除会话
    const handleDeleteSession = (sessionId: string) => {
        setSessions(prev => prev.filter(s => s.id !== sessionId));
        if (currentSessionId === sessionId) {
            setCurrentSessionId(null);
            setMessages([]);
        }
        message.success('会话已删除');
    };



    if (!service) {
        return (
            <PageContainer>
                <div className="text-center py-20 text-gray-500">推理服务不存在</div>
            </PageContainer>
        );
    }

    // ----------------------------------------------------------------------
    // Main Render
    // ----------------------------------------------------------------------



    const renderContent = () => {
        if (service.type === 'object-detection') {
            return <ObjectDetectionPlayground service={service} />;
        }
        if (service.type === 'image-classification') {
            return <ImageClassificationPlayground service={service} />;
        }
        if (service.type === 'custom') {
            return <CustomInferencePlayground service={service} />;
        }
        return null;
    };

    // Chat/Text services handled specially (No Tabs, Separate Fullscreen Logic)
    if (service.type === 'text' || service.type === 'llm' || service.type === 'image-gen') {
        return (
            <div className="h-full w-full flex flex-col bg-white">
                <div className="flex-none px-4 py-3 border-b border-gray-200 bg-gray-50">
                    <Breadcrumb
                        items={[
                            { title: <Link to="/inference">推理服务</Link> },
                            { title: <Link to={`/inference/${id}`}>{service.name}</Link> },
                            { title: '在线推理' },
                        ]}
                    />
                </div>
                <div className="flex-1 overflow-hidden">
                    <ChatPlayground
                        service={service}
                        sessions={sessions}
                        currentSessionId={currentSessionId}
                        messages={messages}
                        onSend={handleSend}
                        onNewSession={handleNewSession}
                        onSelectSession={handleSelectSession}
                        onDeleteSession={handleDeleteSession}
                        isLoading={isLoading}
                        isFullscreen={isFullscreen}
                        onToggleFullscreen={toggleFullscreen}
                    />
                </div>
            </div>
        );
    }

    const items = [
        {
            key: 'playground',
            label: '在线推理',
            children: <div className="h-full flex flex-col overflow-hidden">{renderContent()}</div>,
        },
        {
            key: 'data',
            label: '推理数据',
            children: <div className="p-4 h-full overflow-y-auto custom-scrollbar"><InferenceResultsPanel serviceId={id} /></div>,
        },
    ];

    if (isFullscreen) {
        return (
            <div className="fixed inset-0 z-50 bg-white flex flex-col">
                <Tabs
                    items={items}
                    type="card"
                    className="tabs-pro flex-1 flex flex-col overflow-hidden"
                    tabBarStyle={{ margin: 0, padding: '8px 16px 0', background: '#f9fafb', borderBottom: '1px solid #e5e7eb', flexShrink: 0 }}
                    tabBarExtraContent={
                        <div className="flex items-center gap-2">
                            <ButtonPro
                                type="text"
                                icon={<CompressOutlined />}
                                onClick={toggleFullscreen}
                            >
                                退出全屏
                            </ButtonPro>
                            <ButtonPro type="text" onClick={() => navigate(`/inference/${id}`)}>
                                返回管理
                            </ButtonPro>
                        </div>
                    }
                />
            </div>
        );
    }

    return (
        <div className="h-full w-full flex flex-col bg-white border border-gray-200 shadow-sm overflow-hidden">
            <div className="flex-none px-4 py-3 border-b border-gray-200 bg-gray-50">
                <Breadcrumb
                    items={[
                        { title: <Link to="/inference">推理服务</Link> },
                        { title: <Link to={`/inference/${id}`}>{service.name}</Link> },
                        { title: '在线推理' },
                    ]}
                />
            </div>
            <Tabs
                items={items}
                type="card"
                className="tabs-pro flex-1 flex flex-col overflow-hidden"
                tabBarStyle={{ margin: 0, padding: '8px 16px 0', background: '#f9fafb', borderBottom: '1px solid #e5e7eb', flexShrink: 0 }}
                tabBarExtraContent={
                    <div className="flex items-center gap-2">
                        <ButtonPro
                            type="text"
                            icon={<ExpandOutlined />}
                            onClick={toggleFullscreen}
                        >
                            全屏
                        </ButtonPro>
                    </div>
                }
            />
        </div>
    );
};

export default InferencePlaygroundPage;
