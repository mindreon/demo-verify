import React, { useState, useMemo } from 'react';
import { Select, Switch, Pagination, Progress, Tooltip, Table } from 'antd';
import {
    FileTextOutlined,
    SettingOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import ButtonPro from '../base/ButtonPro';

import carImage from '../../assets/images/car.png';
import catImage from '../../assets/images/cat.png';
import dogImage from '../../assets/images/dog.png';

// 推理结果Tab
const InferenceResultsPanel: React.FC<{ serviceId?: string }> = ({ serviceId }) => {
    // 状态管理
    const [currentPage, setCurrentPage] = useState(1);
    const [resultType, setResultType] = useState('object-detection');
    const pageSize = 8;
    const navigate = useNavigate();

    // 模拟数据生成器
    const getMockData = (type: string) => {
        const base = [
            { id: 1, time: '2026-01-29 17:26:46', name: '28740.jpg', color: 'bg-blue-100', image: carImage },
            { id: 2, time: '2026-01-29 17:22:04', name: '25403.jpg', color: 'bg-green-100', image: dogImage },
            { id: 3, time: '2026-01-29 17:21:34', name: '25403.jpg', color: 'bg-indigo-100', image: catImage },
            { id: 4, time: '2025-12-22 11:19:04', name: '0001.jpg', color: 'bg-orange-100', image: carImage },
            { id: 5, time: '2025-12-22 11:16:53', name: '0003.jpg', color: 'bg-sky-100', image: dogImage },
            { id: 6, time: '2025-12-22 11:12:31', name: '0004.jpg', color: 'bg-purple-100', image: catImage },
            { id: 7, time: '2025-12-22 11:12:30', name: '0001.jpg', color: 'bg-rose-100', image: carImage },
            { id: 8, time: '2025-12-10 10:28:49', name: '0004.jpg', color: 'bg-teal-100', image: dogImage },
            { id: 9, time: '2025-12-10 10:25:12', name: '0005.jpg', color: 'bg-amber-100', image: catImage },
            { id: 10, time: '2025-12-09 09:15:33', name: '0006.jpg', color: 'bg-lime-100', image: carImage },
            { id: 11, time: '2025-12-08 14:20:00', name: '0007.jpg', color: 'bg-cyan-100', image: dogImage },
            { id: 12, time: '2025-12-08 14:18:22', name: '0008.jpg', color: 'bg-emerald-100', image: catImage },
        ];

        if (type === 'image-classification') {
            return base.map(item => ({
                ...item,
                label: 'Golden Retriever',
                confidence: (0.85 + Math.random() * 0.14).toFixed(4),
            }));
        } else if (type === 'text-generation') {
            return base.map(item => ({
                ...item,
                prompt: 'What is the capital of France?',
                response: 'The capital of France is Paris.',
            }));
        } else if (type === 'image-gen') {
            return base.map(item => ({
                ...item,
                prompt: 'A futuristic city with flying cars and neon lights, cyberpunk style, high detail.',
            }));
        } else if (type === 'custom') {
            // Generate specific data table for custom type
            return Array.from({ length: 12 }).map((_, i) => ({
                id: i + 1,
                requestId: `req-${Date.now()}-${i}`,
                serviceName: 'Custom-Service-01',
                version: 'v1.0.2',
                modelName: 'custom-model-x',
                raw: JSON.stringify({ input: { x: i }, output: { y: i * 2 }, metadata: { latency: 20 + i } }),
                time: new Date().toLocaleString()
            }));
        }
        return base;
    };

    const mockResults = useMemo(() => getMockData(resultType), [resultType]);

    // 计算当前页数据
    const currentData = mockResults.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    // Columns for Custom Table
    const customColumns = [
        { title: 'Request ID', dataIndex: 'requestId', key: 'requestId', width: 220 },
        { title: '推理服务名称', dataIndex: 'serviceName', key: 'serviceName' },
        { title: '版本', dataIndex: 'version', key: 'version', width: 100 },
        { title: '模型名称', dataIndex: 'modelName', key: 'modelName' },
        { title: 'Raw 元数据', dataIndex: 'raw', key: 'raw', ellipsis: true },
        { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
    ];


    // 渲染不同类型的卡片内容
    const renderCardContent = (item: any) => {
        if (resultType === 'text-generation') {
            return (
                <div className="h-40 bg-gray-50 p-3 rounded border border-gray-100 overflow-y-auto text-xs font-mono">
                    <div className="mb-2">
                        <span className="text-blue-600 font-bold">User:</span> {item.prompt}
                    </div>
                    <div>
                        <span className="text-green-600 font-bold">AI:</span> {item.response}
                    </div>
                </div>
            );
        }

        return (
            <div className={`aspect-[4/3] ${item.color} relative overflow-hidden mb-2 group-hover:opacity-90 transition-opacity`}>
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                {resultType === 'object-detection' && (
                    <>
                        <div className="absolute top-1/4 left-1/4 w-1/3 h-1/3 border-2 border-green-500 bg-green-500/20"></div>
                        {item.id % 2 === 0 && <div className="absolute top-1/2 right-1/4 w-1/4 h-1/4 border-2 border-green-500 bg-green-500/20"></div>}
                        {item.id % 3 === 0 && <div className="absolute bottom-1/4 left-1/3 w-1/5 h-1/5 border-2 border-green-500 bg-green-500/20"></div>}
                    </>
                )}

                {resultType === 'image-classification' && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-1 text-xs">
                        <div className="flex justify-between">
                            <span>{item.label}</span>
                            <span>{item.confidence}</span>
                        </div>
                        <Progress percent={Math.round(Number(item.confidence) * 100)} size="small" showInfo={false} strokeColor="#4ade80" />
                    </div>
                )}

                {resultType === 'image-gen' && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 text-xs">
                        <div className="line-clamp-2" title={item.prompt}>
                            <span className="text-purple-300 font-bold mr-1">Prompt:</span>
                            {item.prompt}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-700">保存推理结果</span>
                        <Tooltip title="请前往 [推理设置 -> 推理结果配置] 进行修改">
                            <Switch checked={true} disabled />
                        </Tooltip>
                        {serviceId && (
                            <ButtonPro
                                type="link"
                                size="small"
                                icon={<SettingOutlined />}
                                onClick={() => navigate(`/inference/${serviceId}?tab=api`)}
                            >
                                去修改
                            </ButtonPro>
                        )}
                    </div>
                    <div className="h-6 w-px bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-700">查看结果</span>
                        <Select
                            value={resultType}
                            onChange={setResultType}
                            style={{ width: 160 }}
                            options={[
                                { value: 'object-detection', label: '目标检测' },
                                { value: 'image-classification', label: '图像分类' },
                                { value: 'text-generation', label: '文本生成' },
                                { value: 'image-gen', label: '图像生成' },
                                { value: 'custom', label: '自定义推理' },
                            ]}
                        />
                    </div>
                </div>
                <div className="text-gray-400 text-sm">共 {mockResults.length} 条记录</div>
            </div>

            {resultType === 'custom' ? (
                <Table
                    columns={customColumns}
                    dataSource={mockResults as any[]}
                    rowKey="id"
                    pagination={{
                        current: currentPage,
                        pageSize: pageSize,
                        total: mockResults.length,
                        onChange: setCurrentPage,
                        size: 'small'
                    }}
                    size="small"
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden"
                />
            ) : (
                <div className={`grid gap-4 ${resultType === 'text-generation' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
                    {currentData.map((item: any) => (
                        <div key={item.id} className="group bg-white border border-gray-200 p-2 shadow-sm hover:shadow-md transition-shadow">
                            {/* Header: Checkbox + Time */}
                            <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
                                <input type="checkbox" className="rounded border-gray-300" />
                                <span className="font-mono">{item.time}</span>
                            </div>

                            {/* Content Area */}
                            {renderCardContent(item)}

                            {/* Footer: Icon + Filename (Only for image types) */}
                            {resultType !== 'text-generation' && (
                                <div className="flex justify-between items-center px-1">
                                    <FileTextOutlined className="text-gray-400 text-xs" />
                                    <span className="text-xs text-gray-600 font-mono">{item.name}</span>
                                </div>
                            )}
                            {/* Footer for Text Generation (Token usage etc.) */}
                            {resultType === 'text-generation' && (
                                <div className="flex justify-between items-center px-1 mt-2 text-xs text-gray-400">
                                    <span>Tokens: {120 + item.id * 5}</span>
                                    <span>Latency: {50 + item.id * 2}ms</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* 分页器 (Table has built-in pagination, hide this for custom type if using built-in, or sync them) */}
            {/* Since we use built-in pagination for Table, we only show this standalone pagination for Grid views */}
            {resultType !== 'custom' && (
                <div className="flex justify-end mt-4">
                    <Pagination
                        current={currentPage}
                        total={mockResults.length}
                        pageSize={pageSize}
                        onChange={setCurrentPage}
                        showSizeChanger={false}
                        size="small"
                    />
                </div>
            )}
        </div>
    );
};

export default InferenceResultsPanel;
