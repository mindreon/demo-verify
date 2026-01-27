import React, { useState } from 'react';
import { Space, Badge } from 'antd';
import { PlusOutlined, ReloadOutlined, ExperimentOutlined, DashboardOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';

// Mock Data for Fine-tuning Jobs
const finetuneData = [
    { key: '1', name: 'Qwen2-7b-LoRA', group: 'NLP-Team', status: 'Running', baseModel: 'Qwen2-7b', dataset: 'custom-sft-data', method: 'LoRA', duration: '3h 45m', user: 'admin' },
    { key: '2', name: 'Llama3-QLoRA-Medical', group: 'Medical-Research', status: 'Completed', baseModel: 'Llama3-8b', dataset: 'medical-qa', method: 'QLoRA', duration: '8h 20m', user: 'researcher_1' },
    { key: '3', name: 'ChatGLM4-Full-FT', group: 'NLP-Team', status: 'Failed', baseModel: 'ChatGLM4-9b', dataset: 'identity-dataset', method: 'Full', duration: '25m', user: 'dev_team' },
];

// Mock Data for Evaluation Jobs
const evaluationData = [
    { key: '1', name: 'Qwen2-Eval-C-Eval', group: 'NLP-Team', status: 'Completed', model: 'Qwen2-7b-LoRA-v1', dataset: 'c-eval', metric: 'Accuracy: 82.3%', completedAt: '2023-10-26 10:00' },
    { key: '2', name: 'Llama3-Eval-CMMLU', group: 'Medical-Research', status: 'Running', model: 'Llama3-QLoRA-Medical-v1', dataset: 'cmmlu', metric: '-', completedAt: '-' },
    { key: '3', name: 'ChatGLM4-Eval-MMLU', group: 'NLP-Team', status: 'Pending', model: 'ChatGLM4-Full-FT-v2', dataset: 'mmlu', metric: '-', completedAt: '-' },
];

const FineTunePage: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('finetune');

    const columnsFineTune = [
        {
            title: '任务名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: typeof finetuneData[0]) => (
                <a onClick={() => navigate(`/finetune/${record.key}`)} className="font-medium text-tech-blue hover:underline cursor-pointer">{text}</a>
            )
        },
        {
            title: '任务分组',
            dataIndex: 'group',
            key: 'group',
            render: (text: string) => <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded text-xs">{text}</span>
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = 'default';
                if (status === 'Running') color = 'processing';
                if (status === 'Completed') color = 'success';
                if (status === 'Failed') color = 'error';
                return <Badge status={color as any} text={status} />;
            }
        },
        { title: '基础模型', dataIndex: 'baseModel', key: 'baseModel' },
        { title: '数据集', dataIndex: 'dataset', key: 'dataset', render: (text: string) => <span className="text-gray-500">{text}</span> },
        { title: '训练方法', dataIndex: 'method', key: 'method', render: (text: string) => <span className="text-purple-600 bg-purple-50 px-2 py-0.5 rounded text-xs">{text}</span> },
        { title: '运行时长', dataIndex: 'duration', key: 'duration' },
        { title: '创建者', dataIndex: 'user', key: 'user' },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: typeof finetuneData[0]) => (
                <Space size="middle">
                    <ButtonPro type="link" size="small" className="p-0 text-tech-blue" onClick={() => navigate(`/finetune/${record.key}`)}>详情</ButtonPro>
                    <ButtonPro type="link" size="small" danger className="p-0">停止</ButtonPro>
                </Space>
            ),
        },
    ];

    const columnsEvaluation = [
        {
            title: '评估任务',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: typeof evaluationData[0]) => (
                <a onClick={() => navigate(`/finetune/${record.key}?type=evaluation`)} className="font-medium text-tech-blue hover:underline cursor-pointer">{text}</a>
            )
        },
        {
            title: '任务分组',
            dataIndex: 'group',
            key: 'group',
            render: (text: string) => <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded text-xs">{text}</span>
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = 'default';
                if (status === 'Running') color = 'processing';
                if (status === 'Completed') color = 'success';
                if (status === 'Pending') color = 'warning';
                return <Badge status={color as any} text={status} />;
            }
        },
        { title: '待评测模型', dataIndex: 'model', key: 'model' },
        { title: '测试集', dataIndex: 'dataset', key: 'dataset' },
        { title: '关键指标', dataIndex: 'metric', key: 'metric', render: (text: string) => <span className="text-green-600 font-medium">{text}</span> },
        { title: '完成时间', dataIndex: 'completedAt', key: 'completedAt' },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: typeof evaluationData[0]) => (
                <Space size="middle">
                    <ButtonPro type="link" size="small" className="p-0 text-tech-blue" onClick={() => navigate(`/finetune/${record.key}?type=evaluation`)}>报告</ButtonPro>
                </Space>
            ),
        },
    ];

    return (
        <PageContainer maxWidth="max-w-full">
            <CardPro
                className="min-h-[600px] shadow-sm"
                title={
                    <div className="flex items-center gap-4">
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                            微调与评估
                        </span>
                        <div className="flex bg-gray-100/80 p-1 rounded-lg">
                            <div
                                className={`cursor-pointer px-4 py-1 rounded-md text-sm transition-all ${activeTab === 'finetune' ? 'bg-white text-tech-blue font-semibold shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                onClick={() => setActiveTab('finetune')}
                            >
                                <ExperimentOutlined className="mr-2" />微调任务
                            </div>
                            <div
                                className={`cursor-pointer px-4 py-1 rounded-md text-sm transition-all ${activeTab === 'evaluation' ? 'bg-white text-tech-purple font-semibold shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                onClick={() => setActiveTab('evaluation')}
                            >
                                <DashboardOutlined className="mr-2" />评估任务
                            </div>
                        </div>
                    </div>
                }
                extra={
                    <Space>
                        <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
                        <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => navigate('/finetune/new')} gradient>
                            新建任务
                        </ButtonPro>
                    </Space>
                }
            >
                {activeTab === 'finetune' ? (
                    <TablePro dataSource={finetuneData} columns={columnsFineTune} pagination={{ pageSize: 10 }} />
                ) : (
                    <TablePro dataSource={evaluationData} columns={columnsEvaluation} pagination={{ pageSize: 10 }} />
                )}
            </CardPro>
        </PageContainer>
    );
};

export default FineTunePage;
