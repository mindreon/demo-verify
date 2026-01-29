import React, { useState, useRef, useEffect } from 'react';
import { Breadcrumb, Select, Input, Upload, Image, Spin, Empty, Badge, Tooltip, message } from 'antd';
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
import type { InferenceSession, InferenceMessage } from '../types/inferenceTypes';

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
                <div className={`rounded-2xl px-4 py-3 ${isUser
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
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {message.content.split('```').map((part, i) => {
                            if (i % 2 === 1) {
                                // 代码块
                                const lines = part.split('\n');
                                const _lang = lines[0];
                                const code = lines.slice(1).join('\n');
                                return (
                                    <pre key={i} className={`my-2 p-3 rounded-lg text-xs overflow-x-auto ${isUser ? 'bg-blue-600' : 'bg-gray-900 text-gray-100'
                                        }`}>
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

// 主组件
const InferencePlaygroundPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // 全屏状态
    const [isFullscreen, setIsFullscreen] = useState(false);

    // 推理模式
    const [mode, setMode] = useState<'chat' | 'completion' | 'image'>('chat');

    // 选中的版本
    const [selectedVersion, setSelectedVersion] = useState<string>('');

    // 历史会话
    const [sessions, setSessions] = useState<InferenceSession[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

    // 消息列表
    const [messages, setMessages] = useState<InferenceMessage[]>([]);

    // 输入
    const [inputText, setInputText] = useState('');
    const [uploadedImages, setUploadedImages] = useState<string[]>([]);

    // 加载状态
    const [isLoading, setIsLoading] = useState(false);

    // 侧边栏
    const [showHistory, setShowHistory] = useState(true);

    // 滚动容器
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // 获取服务
    const service = getInferenceService(id || '');

    // 初始化
    useEffect(() => {
        if (service) {
            // 设置默认版本
            if (service.versions.length > 0 && !selectedVersion) {
                setSelectedVersion(service.versions[0].id);
            }
            // 加载会话
            const serviceSessions = getInferenceSessions(service.id);
            setSessions(serviceSessions);
            // 如果有会话，选择第一个
            if (serviceSessions.length > 0) {
                setCurrentSessionId(serviceSessions[0].id);
                setMessages(serviceSessions[0].messages);
            }
        }
    }, [service, selectedVersion]);

    // 滚动到底部
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // 全屏切换
    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
    };

    // 发送消息
    const handleSend = async () => {
        if (!inputText.trim() && uploadedImages.length === 0) return;

        const userMessage: InferenceMessage = {
            role: 'user',
            content: inputText,
            timestamp: new Date().toLocaleString(),
            images: uploadedImages.length > 0 ? [...uploadedImages] : undefined,
        };

        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setUploadedImages([]);
        setIsLoading(true);

        // 模拟API调用
        setTimeout(() => {
            const assistantMessage: InferenceMessage = {
                role: 'assistant',
                content: generateMockResponse(inputText),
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
            mode: mode,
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

    // 图片上传
    const handleImageUpload = (info: any) => {
        // 这里模拟上传，实际应该上传到服务器
        const url = URL.createObjectURL(info.file);
        setUploadedImages(prev => [...prev, url]);
    };

    if (!service) {
        return (
            <PageContainer>
                <div className="text-center py-20 text-gray-500">推理服务不存在</div>
            </PageContainer>
        );
    }

    // 全屏模式下的容器样式
    const containerClass = isFullscreen
        ? 'fixed inset-0 z-50 bg-gray-100'
        : '';

    const content = (
        <div className={`h-[calc(100vh-180px)] ${isFullscreen ? 'h-screen' : ''} flex`}>
            {/* 左侧：历史记录 */}
            {showHistory && (
                <div className="w-72 border-r border-gray-200 shrink-0">
                    <HistorySidebar
                        sessions={sessions}
                        currentSessionId={currentSessionId}
                        onSelect={handleSelectSession}
                        onNew={handleNewSession}
                        onDelete={handleDeleteSession}
                    />
                </div>
            )}

            {/* 右侧：推理面板 */}
            <div className="flex-1 flex flex-col bg-gray-50">
                {/* 顶部工具栏 */}
                <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <ButtonPro
                            type="text"
                            icon={showHistory ? <CloseOutlined /> : <HistoryOutlined />}
                            onClick={() => setShowHistory(!showHistory)}
                        >
                            {showHistory ? '' : '历史'}
                        </ButtonPro>

                        <div className="h-4 w-px bg-gray-200" />

                        <div className="flex items-center gap-2">
                            <span className="text-gray-500 text-sm">版本:</span>
                            <Select
                                value={selectedVersion}
                                onChange={setSelectedVersion}
                                className="w-36"
                                size="small"
                                options={service.versions.map(v => ({
                                    value: v.id,
                                    label: (
                                        <span className="flex items-center gap-2">
                                            <Badge status={v.status === 'Running' ? 'success' : 'default'} />
                                            {v.name}
                                        </span>
                                    ),
                                }))}
                            />
                        </div>

                        <ModeSelector mode={mode} onChange={setMode} />
                    </div>

                    <div className="flex items-center gap-2">
                        <ButtonPro type="text" icon={<SettingOutlined />} />
                        <ButtonPro
                            type="text"
                            icon={isFullscreen ? <CompressOutlined /> : <ExpandOutlined />}
                            onClick={toggleFullscreen}
                        >
                            {isFullscreen ? '退出全屏' : '全屏'}
                        </ButtonPro>
                        {isFullscreen && (
                            <ButtonPro type="text" onClick={() => navigate(`/inference/${id}`)}>
                                返回管理
                            </ButtonPro>
                        )}
                    </div>
                </div>

                {/* 消息区域 */}
                <div className="flex-1 overflow-y-auto p-6">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <RobotOutlined className="text-6xl mb-4 text-gray-300" />
                            <div className="text-lg font-medium text-gray-500 mb-2">开始对话</div>
                            <div className="text-sm">向 {service.name} 发送你的第一条消息</div>
                        </div>
                    ) : (
                        <div className="max-w-4xl mx-auto space-y-6">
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
                <div className="border-t border-gray-200 bg-white p-4 shrink-0">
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

    if (isFullscreen) {
        return <div className={containerClass}>{content}</div>;
    }

    return (
        <PageContainer maxWidth="max-w-full">
            <Breadcrumb
                items={[
                    { title: <Link to="/inference">推理服务</Link> },
                    { title: <Link to={`/inference/${id}`}>{service.name}</Link> },
                    { title: '推理测试' },
                ]}
                className="mb-4"
            />

            <CardPro className="shadow-sm overflow-hidden p-0">
                {content}
            </CardPro>
        </PageContainer>
    );
};

export default InferencePlaygroundPage;
