import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Tag, Tabs, Breadcrumb, Space, Tree } from 'antd';
import {
    ArrowLeftOutlined,
    DownloadOutlined,
    BarChartOutlined,
    FileImageOutlined,
    CheckCircleOutlined,
    SyncOutlined,
    FolderOutlined,
    FolderOpenOutlined,
    FileOutlined,
    CodeOutlined,
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PageContainer from '../components/base/PageContainer';
import ButtonPro from '../components/base/ButtonPro';

// ------------------------------------------------------------------
// Mock Data for Detail
// ------------------------------------------------------------------
const mockDetailData = {
    id: '1',
    title: 'Llama-3-8b Fine-tuning Accuracy',
    status: 'success',
    metrics: [
        { name: 'Epoch 1', accuracy: 40, loss: 2.5, learning_rate: 5e-5, grad_norm: 2.1, steps_per_sec: 1.2 },
        { name: 'Epoch 2', accuracy: 55, loss: 2.1, learning_rate: 4.5e-5, grad_norm: 1.8, steps_per_sec: 1.3 },
        { name: 'Epoch 3', accuracy: 68, loss: 1.8, learning_rate: 4e-5, grad_norm: 1.5, steps_per_sec: 1.25 },
        { name: 'Epoch 4', accuracy: 75, loss: 1.5, learning_rate: 3.5e-5, grad_norm: 1.2, steps_per_sec: 1.4 },
        { name: 'Epoch 5', accuracy: 82, loss: 1.2, learning_rate: 3e-5, grad_norm: 1.0, steps_per_sec: 1.35 },
        { name: 'Epoch 6', accuracy: 88, loss: 0.9, learning_rate: 2.5e-5, grad_norm: 0.8, steps_per_sec: 1.45 },
        { name: 'Epoch 7', accuracy: 92.5, loss: 0.6, learning_rate: 2e-5, grad_norm: 0.6, steps_per_sec: 1.5 },
    ],
    // Tree Structure for Outputs
    outputs: [
        {
            title: 'checkpoints',
            key: 'checkpoints',
            children: [
                { title: 'checkpoint-100.pt', key: 'checkpoint-100.pt', isLeaf: true, type: 'model', size: '5GB' },
                { title: 'checkpoint-200.pt', key: 'checkpoint-200.pt', isLeaf: true, type: 'model', size: '5GB' },
                { title: 'final_model.pt', key: 'final_model.pt', isLeaf: true, type: 'model', size: '5GB' },
            ]
        },
        {
            title: 'logs',
            key: 'logs',
            children: [
                { title: 'training.log', key: 'training.log', isLeaf: true, type: 'log', size: '2MB' },
                { title: 'events.out.tfevents', key: 'events.out.tfevents', isLeaf: true, type: 'log', size: '15MB' },
            ]
        },
        {
            title: 'visualizations',
            key: 'visualizations',
            children: [
                { title: 'confusion_matrix.png', key: 'confusion_matrix.png', isLeaf: true, type: 'image', size: '1.2MB' },
                { title: 'loss_curve.png', key: 'loss_curve.png', isLeaf: true, type: 'image', size: '0.8MB' },
            ]
        },
        { title: 'config.json', key: 'config.json', isLeaf: true, type: 'json', size: '4KB' },
    ]
};

const ExperimentDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('charts');
    const [selectedFile, setSelectedFile] = useState<any>(null);

    const isSuccess = mockDetailData.status === 'success';

    // Handle Tree Selection
    const onSelect = (_: React.Key[], info: any) => {
        if (info.node.isLeaf) {
            setSelectedFile(info.node);
        } else {
            setSelectedFile(null); // Deselect if folder
        }
    };

    // Render Preview Content
    const renderPreview = () => {
        if (!selectedFile) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <FolderOutlined className="text-5xl mb-4 text-gray-300" />
                    <p>Select a file from the tree to preview</p>
                </div>
            );
        }

        const { type, title } = selectedFile;

        if (type === 'image' || title.endsWith('.png') || title.endsWith('.jpg')) {
            return (
                <div className="flex flex-col items-center justify-center h-full bg-gray-900/5 rounded-lg border border-gray-200 p-4">
                    <div className="bg-white p-2 shadow-sm rounded border border-gray-100">
                        {/* Placeholder for actual image */}
                        <div className="w-[400px] h-[300px] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400">
                            [Image Preview: {title}]
                        </div>
                    </div>
                    <p className="mt-4 text-gray-500 font-mono text-sm">{title}</p>
                </div>
            );
        }

        if (type === 'json' || type === 'log' || title.endsWith('.json') || title.endsWith('.txt') || title.endsWith('.log')) {
            return (
                <div className="h-full flex flex-col">
                    <div className="bg-gray-800 text-gray-300 px-4 py-2 text-xs font-mono rounded-t-lg flex justify-between items-center">
                        <span>{title}</span>
                        <span className="opacity-60">{selectedFile.size}</span>
                    </div>
                    <div className="flex-1 bg-[#1e1e1e] p-4 rounded-b-lg overflow-auto font-mono text-sm text-green-400 leading-relaxed shadow-inner custom-scrollbar">
                        {/* Mock Content */}
                        {type === 'json' ? (
                            <pre>{`{
  "learning_rate": 2e-5,
  "batch_size": 32,
  "epochs": 10,
  "optimizer": "adamw",
  "seed": 42
}`}</pre>
                        ) : (
                            <pre>{`[2024-05-20 14:00:01] INFO: Starting training...
[2024-05-20 14:00:05] INFO: Epoch 1/10 | Loss: 2.543 | Acc: 40.1%
[2024-05-20 14:05:12] INFO: Epoch 2/10 | Loss: 2.102 | Acc: 55.4%
[2024-05-20 14:10:23] INFO: Checkpoint saved to checkpoints/checkpoint-200.pt
...
`}</pre>
                        )}
                    </div>
                </div>
            )
        }

        // Default / Binary / Model
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <FileOutlined className="text-5xl mb-4 text-blue-200" />
                <p className="text-lg font-medium text-gray-700">{title}</p>
                <p className="text-sm text-gray-400 mb-6">{selectedFile.size}</p>
                <ButtonPro type="primary" icon={<DownloadOutlined />} gradient>
                    Download File
                </ButtonPro>
            </div>
        )

    }

    return (
        <PageContainer maxWidth="max-w-full">
            {/* Header / Breadcrumb */}
            <div className="mb-6">
                <Breadcrumb
                    items={[
                        { title: <a onClick={() => navigate('/experiments')}>实验管理</a> },
                        { title: '实验详情' },
                    ]}
                    className="mb-4"
                />
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <ButtonPro
                                icon={<ArrowLeftOutlined />}
                                type="text"
                                className="mr-2"
                                onClick={() => navigate('/experiments')}
                            />
                            <h1 className="text-2xl font-bold text-gray-800 m-0">
                                {mockDetailData.title}
                            </h1>
                            <Tag
                                icon={isSuccess ? <CheckCircleOutlined /> : <SyncOutlined spin />}
                                color={isSuccess ? 'success' : 'processing'}
                                className="border-none px-3 py-1 text-sm"
                            >
                                {mockDetailData.status.toUpperCase()}
                            </Tag>
                        </div>
                        <p className="text-gray-500 ml-12">
                            ID: {id} • Created by SanMu • 2h ago
                        </p>
                    </div>
                    <Space>
                        <ButtonPro icon={<DownloadOutlined />}>全部下载</ButtonPro>
                    </Space>
                </div>
            </div>

            {/* Content Tabs */}
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                type="card"
                className="custom-tabs"
                items={[
                    {
                        key: 'charts',
                        label: <span><BarChartOutlined /> 核心指标</span>,
                        children: (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {[
                                    { title: 'Loss', dataKey: 'loss', color: '#ff7043' },
                                    { title: 'Accuracy', dataKey: 'accuracy', color: '#1677ff' },
                                    { title: 'Learning Rate', dataKey: 'learning_rate', color: '#52c41a' },
                                    { title: 'Gradient Norm', dataKey: 'grad_norm', color: '#faad14' },
                                    { title: 'Steps / Sec', dataKey: 'steps_per_sec', color: '#722ed1' },
                                ].map((metric) => (
                                    <Card
                                        key={metric.dataKey}
                                        title={<span className="text-sm font-medium text-gray-600">{metric.title}</span>}
                                        size="small"
                                        className="shadow-sm hover:shadow-md transition-shadow"
                                        bodyStyle={{ padding: '12px' }}
                                    >
                                        <div className="h-48">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={mockDetailData.metrics}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                                    <XAxis
                                                        dataKey="name"
                                                        tick={{ fontSize: 10 }}
                                                        tickLine={false}
                                                        axisLine={false}
                                                        interval="preserveStartEnd"
                                                    />
                                                    <YAxis
                                                        tick={{ fontSize: 10 }}
                                                        tickLine={false}
                                                        axisLine={false}
                                                        width={30}
                                                    />
                                                    <Tooltip
                                                        contentStyle={{ borderRadius: '4px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', fontSize: '12px' }}
                                                        itemStyle={{ padding: 0 }}
                                                    />
                                                    <Line
                                                        type="monotone"
                                                        dataKey={metric.dataKey}
                                                        stroke={metric.color}
                                                        strokeWidth={2}
                                                        dot={false}
                                                        activeDot={{ r: 4 }}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )
                    },
                    {
                        key: 'outputs',
                        label: <span><FolderOutlined /> 产出文件</span>,
                        children: (
                            <Card className="shadow-sm min-h-[500px]" bodyStyle={{ padding: 0, height: '500px' }}>
                                <div className="flex h-full">
                                    {/* Left Tree */}
                                    <div className="w-1/3 border-r border-gray-200 overflow-y-auto p-4 bg-gray-50/50">
                                        <div className="text-xs font-bold text-gray-500 uppercase mb-3 px-2">File Navigator</div>
                                        <Tree
                                            showLine
                                            showIcon
                                            defaultExpandAll
                                            treeData={mockDetailData.outputs}
                                            onSelect={onSelect}
                                            icon={(props: any) => {
                                                if (!props.isLeaf) return <FolderOpenOutlined className="text-blue-400" />;
                                                if (props.title.toString().endsWith('.png')) return <FileImageOutlined className="text-purple-500" />;
                                                if (props.title.toString().endsWith('.json') || props.title.toString().endsWith('.log')) return <CodeOutlined className="text-orange-500" />;
                                                return <FileOutlined className="text-gray-400" />;
                                            }}
                                            className="bg-transparent"
                                        />
                                    </div>

                                    {/* Right Preview */}
                                    <div className="flex-1 bg-white p-6 overflow-hidden">
                                        {renderPreview()}
                                    </div>
                                </div>
                            </Card>
                        )
                    }
                ]}
            />
        </PageContainer>
    );
};

export default ExperimentDetailPage;
