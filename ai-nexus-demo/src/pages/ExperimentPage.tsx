import React, { useState } from 'react';
import { Card, Tag, Input } from 'antd';
import {
    ExperimentOutlined,
    SearchOutlined,
    FilterOutlined,
    FileImageOutlined,
    FileTextOutlined,
    BarChartOutlined,
    DashboardOutlined,
    EyeOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    SyncOutlined,
    RocketOutlined
} from '@ant-design/icons';
import { LineChart, Line, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import ButtonPro from '../components/base/ButtonPro';

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------
type ExperimentType = 'training' | 'inference' | 'evaluation' | 'dataset';
type OutputType = 'metric' | 'file' | 'image' | 'data';

interface ExperimentOutput {
    id: string;
    title: string;
    type: ExperimentType;
    outputType: OutputType;
    mainMetric?: {
        label: string;
        value: string | number;
        trend?: 'up' | 'down' | 'stable';
        unit?: string;
    };
    status: 'success' | 'failed' | 'processing';
    probabilityLikeValue: number; // 0-100
    yesNoLikeInfo?: {
        yesLabel: string;
        noLabel: string;
        yesValue: number;
        noValue: number;
    };
    chartData?: { name: string; value: number }[];
    meta: {
        author: string;
        time: string;
        volume?: string;
    };
    tags: string[];
}

// ------------------------------------------------------------------
// Mock Data
// ------------------------------------------------------------------
const mockTrendData = [
    { name: '1', value: 30 }, { name: '2', value: 32 }, { name: '3', value: 28 }, { name: '4', value: 35 },
    { name: '5', value: 40 }, { name: '6', value: 42 }, { name: '7', value: 38 }, { name: '8', value: 45 },
    { name: '9', value: 50 }, { name: '10', value: 55 }, { name: '11', value: 52 }, { name: '12', value: 60 },
    { name: '13', value: 65 }, { name: '14', value: 62 }, { name: '15', value: 70 }, { name: '16', value: 75 },
    { name: '17', value: 78 }, { name: '18', value: 80 }, { name: '19', value: 85 }, { name: '20', value: 92 },
];
const mockLossData = [
    { name: '1', value: 90 }, { name: '2', value: 85 }, { name: '3', value: 82 }, { name: '4', value: 80 },
    { name: '5', value: 75 }, { name: '6', value: 72 }, { name: '7', value: 68 }, { name: '8', value: 65 },
    { name: '9', value: 60 }, { name: '10', value: 55 }, { name: '11', value: 52 }, { name: '12', value: 48 },
    { name: '13', value: 45 }, { name: '14', value: 40 }, { name: '15', value: 35 }, { name: '16', value: 30 },
    { name: '17', value: 28 }, { name: '18', value: 25 }, { name: '19', value: 20 }, { name: '20', value: 15 },
];

const mockExperiments: ExperimentOutput[] = [
    {
        id: '1',
        title: 'Llama-3-8b Fine-tuning Accuracy',
        type: 'training',
        outputType: 'metric',
        mainMetric: {
            label: 'Accuracy',
            value: '92.5',
            unit: '%',
            trend: 'up'
        },
        status: 'success',
        probabilityLikeValue: 92,
        chartData: mockTrendData,
        yesNoLikeInfo: {
            yesLabel: 'Pass',
            noLabel: 'Fail',
            yesValue: 92,
            noValue: 8
        },
        meta: {
            author: 'SanMu',
            time: '2h ago',
            volume: 'Epoch 15'
        },
        tags: ['LLM', 'Fine-tune']
    },
    {
        id: '2',
        title: 'Object Detection Inference Latency',
        type: 'inference',
        outputType: 'metric',
        mainMetric: {
            label: 'Latency',
            value: '45',
            unit: 'ms',
            trend: 'down'
        },
        status: 'success',
        probabilityLikeValue: 88,
        chartData: mockLossData,
        yesNoLikeInfo: {
            yesLabel: '<50ms',
            noLabel: '>50ms',
            yesValue: 88,
            noValue: 12
        },
        meta: {
            author: 'Team A',
            time: '5m ago',
            volume: 'Batch 1'
        },
        tags: ['YOLOv8', 'Edge']
    },
    {
        id: '3',
        title: 'Generated Images for Campaign 2024',
        type: 'inference',
        outputType: 'image',
        mainMetric: {
            label: 'Quality Score',
            value: '8.5',
            unit: '/10'
        },
        status: 'processing',
        probabilityLikeValue: 60,
        meta: {
            author: 'DesignBot',
            time: 'Just now',
            volume: '50 imgs'
        },
        tags: ['Stable Diffusion', 'Marketing']
    },
    {
        id: '4',
        title: 'Customer Sentiment Analysis Dataset',
        type: 'dataset',
        outputType: 'data',
        mainMetric: {
            label: 'Samples',
            value: '50k',
        },
        status: 'success',
        probabilityLikeValue: 100,
        chartData: [
            { name: 'C1', value: 45 }, { name: 'C2', value: 32 }, { name: 'C3', value: 58 }, { name: 'C4', value: 24 },
            { name: 'C5', value: 41 }, { name: 'C6', value: 36 }, { name: 'C7', value: 49 }, { name: 'C8', value: 28 },
            { name: 'C9', value: 52 }, { name: 'C10', value: 38 }, { name: 'C11', value: 44 }, { name: 'C12', value: 30 },
            { name: 'C13', value: 55 }, { name: 'C14', value: 22 }, { name: 'C15', value: 48 },
        ],
        yesNoLikeInfo: {
            yesLabel: 'Clean',
            noLabel: 'Dirty',
            yesValue: 98,
            noValue: 2
        },
        meta: {
            author: 'DataOps',
            time: '1d ago',
            volume: '250MB'
        },
        tags: ['NLP', 'Cleaned']
    },
    {
        id: '5',
        title: 'ResNet50 Evaluation on ImageNet',
        type: 'evaluation',
        outputType: 'metric',
        mainMetric: {
            label: 'Top-1 Acc',
            value: '76.3',
            unit: '%'
        },
        status: 'failed',
        probabilityLikeValue: 10,
        chartData: mockLossData,
        yesNoLikeInfo: {
            yesLabel: 'Success',
            noLabel: 'Fail',
            yesValue: 10,
            noValue: 90
        },
        meta: {
            author: 'SanMu',
            time: '3d ago',
            volume: 'Log 23'
        },
        tags: ['CV', 'Benchmark']
    },
];

// ------------------------------------------------------------------
// Components
// ------------------------------------------------------------------

// TensorBoard Style Mini Chart
const MiniTensorBoardChart: React.FC<{ data: { name: string; value: number }[], color?: string }> = ({ data, color = "#ff7043" }) => {
    return (
        <div className="w-full h-full bg-gray-50 rounded border border-gray-100 p-0.5">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#e5e7eb" />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

const MiniBarChart: React.FC<{ data: { name: string; value: number }[] }> = ({ data }) => {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
                <Bar dataKey="value" fill="#1677ff" radius={[2, 2, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
};


const ExperimentCard: React.FC<{ data: ExperimentOutput }> = ({ data }) => {
    const navigate = useNavigate();
    const isSuccess = data.status === 'success';
    const isProcessing = data.status === 'processing';

    const getIcon = () => {
        switch (data.outputType) {
            case 'image': return <FileImageOutlined />;
            case 'metric': return <BarChartOutlined />;
            case 'file': return <FileTextOutlined />;
            default: return <DashboardOutlined />;
        }
    };

    // Determine Chart type based on data
    const renderChart = () => {
        if (!data.chartData) {
            // Fallback to progress bar or Yes/No split
            if (data.yesNoLikeInfo) {
                return (
                    <div className="space-y-4 pt-2">
                        <div className="relative h-2 w-full bg-red-100 rounded-full overflow-hidden flex">
                            <div
                                className="h-full bg-emerald-500"
                                style={{ width: `${data.yesNoLikeInfo.yesValue}%` }}
                            />
                            <div
                                className="h-full bg-rose-500"
                                style={{ width: `${data.yesNoLikeInfo.noValue}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between text-xs font-medium text-gray-600">
                            <span className="text-emerald-600">{data.yesNoLikeInfo.yesLabel} {data.yesNoLikeInfo.yesValue}%</span>
                            <span className="text-rose-600">{data.yesNoLikeInfo.noLabel} {data.yesNoLikeInfo.noValue}%</span>
                        </div>
                    </div>
                );
            }
            return (
                <div className="h-16 flex items-center justify-center text-gray-300 bg-gray-50 rounded">
                    No Data
                </div>
            )
        }

        // Use MiniBarChart for Dataset (Pos/Neg)
        if (data.type === 'dataset') {
            return <MiniBarChart data={data.chartData} />;
        }

        // Use TensorBoard Style Chart for metrics
        // Color logic: Orange/warm for Loss (usually), Blue/Cool for Accuracy
        const color = data.id === '1' ? '#1677ff' : '#ff7043';
        return <MiniTensorBoardChart data={data.chartData} color={color} />;
    };

    return (
        <Card
            hoverable
            className="h-full border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
            classNames={{ body: "p-3 flex flex-col h-full relative" }}
            onClick={() => navigate(`/experiments/${data.id}`)}
        >
            {/* Status Dot (Top Right) */}
            <div className="absolute top-3 right-3 z-10">
                <Tag
                    icon={isSuccess ? <CheckCircleOutlined /> : isProcessing ? <SyncOutlined spin /> : <CloseCircleOutlined />}
                    color={isSuccess ? 'success' : isProcessing ? 'processing' : 'error'}
                    className="m-0 border-none bg-white shadow-sm"
                >
                    {data.status}
                </Tag>
            </div>

            <div className="flex items-start justify-between mb-3 pr-16">
                {/* Icon */}
                <div className="p-2 bg-gray-50 text-gray-600 rounded-lg text-lg group-hover:bg-blue-50 group-hover:text-tech-blue transition-colors duration-300">
                    {getIcon()}
                </div>
            </div>

            {/* Title */}
            <h3 className="text-sm font-bold text-gray-800 leading-snug mb-2 line-clamp-2 h-10">
                {data.title}
            </h3>

            {/* Main Metric */}
            <div className="mb-3">
                <div className="text-2xl font-bold font-mono text-gray-900 tracking-tight">
                    {data.mainMetric?.value}
                    <span className="text-xs font-medium text-gray-500 ml-1">{data.mainMetric?.unit}</span>
                </div>
            </div>

            {/* Visualization Area - Fixed Height */}
            <div className="h-20 w-full mt-auto mb-3">
                {renderChart()}
            </div>

            {/* Footer Meta */}
            <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-50">
                <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-600">{data.meta.author}</span>
                </div>
                {/* Time */}
                <div>
                    {data.meta.time}
                </div>
            </div>
        </Card>
    );
};

const ExperimentPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<string>('all');

    return (
        <PageContainer maxWidth="max-w-full">
            <div className="mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple flex items-center gap-2">
                            <ExperimentOutlined className="text-tech-blue" />
                            实验产出管理
                        </h1>
                        <p className="text-gray-500 mt-1">
                            集中管理所有任务的产出物：指标、文件、推理数据及图表
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <div className="relative">
                            <Input
                                placeholder="搜索实验..."
                                prefix={<SearchOutlined className="text-gray-300" />}
                                className="w-64 rounded-full bg-white border-gray-200 hover:border-tech-blue focus:border-tech-blue"
                            />
                        </div>
                        <ButtonPro type="primary" icon={<RocketOutlined />} gradient>
                            新建实验
                        </ButtonPro>
                    </div>
                </div>

                {/* Filter / Tabs Area */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {['all', 'training', 'inference', 'evaluation', 'dataset'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`
                                px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap
                                ${activeTab === tab
                                    ? 'bg-tech-blue text-white shadow-md shadow-blue-200'
                                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}
                            `}
                        >
                            {tab === 'all' ? '全部' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                    <div className="bg-gray-200 w-px h-6 mx-2" />
                    <button className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500">
                        <FilterOutlined />
                    </button>
                    <button className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500">
                        <EyeOutlined />
                    </button>
                </div>
            </div>

            {/* Grid Content */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 pb-10">
                {mockExperiments.map((exp) => (
                    <ExperimentCard key={exp.id} data={exp} />
                ))}
                {/* Repeat mock data for visual fullness */}
                {mockExperiments.map((exp) => (
                    <ExperimentCard key={`dup-${exp.id}`} data={{ ...exp, id: `dup-${exp.id}` }} />
                ))}
                {mockExperiments.map((exp) => (
                    <ExperimentCard key={`dup2-${exp.id}`} data={{ ...exp, id: `dup2-${exp.id}` }} />
                ))}
            </div>

        </PageContainer>
    );
};

export default ExperimentPage;
