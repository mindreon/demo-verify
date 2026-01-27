
import React, { useState } from 'react';
import { Space, Badge } from 'antd';
import { PlusOutlined, ReloadOutlined, ExperimentOutlined, DashboardOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';



// Mock Data for Training Jobs
const trainingData = [
    { key: '1', name: 'Llama2-7b-FineTune', group: 'NLP-Team', status: 'Running', baseModel: 'Llama2-7b', dataset: 'alpaca-zh', duration: '2h 15m', user: 'admin' },
    { key: '2', name: 'ChatGLM3-LoRA', group: 'NLP-Team', status: 'Completed', baseModel: 'ChatGLM3-6b', dataset: 'identity-dataset', duration: '4h 30m', user: 'dev_team' },
    { key: '3', name: 'Baichuan2-SFT', group: 'Medical-Research', status: 'Failed', baseModel: 'Baichuan2-13b', dataset: 'medical-dialogue', duration: '15m', user: 'researcher_1' },
];

// Mock Data for Evaluation Jobs
const evaluationData = [
    { key: '1', name: 'Llama2-Eval-C-Eval', group: 'NLP-Team', status: 'Completed', model: 'Llama2-7b-FineTune-v1', dataset: 'c-eval', metric: 'Accuracy: 78.5%', completedAt: '2023-10-25 14:00' },
    { key: '2', name: 'ChatGLM3-Eval-CMMLU', group: 'NLP-Team', status: 'Running', model: 'ChatGLM3-LoRA-v2', dataset: 'cmmlu', metric: '-', completedAt: '-' },
];

const TrainingPage: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('training');


    const columnsTraining = [
        {
            title: '任务名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: typeof trainingData[0]) => (
                <a onClick={() => navigate(`/training/${record.key}`)} className="font-medium text-tech-blue hover:underline cursor-pointer">{text}</a>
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
        { title: '运行时长', dataIndex: 'duration', key: 'duration' },
        { title: '创建者', dataIndex: 'user', key: 'user' },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: typeof trainingData[0]) => (
                <Space size="middle">
                    <ButtonPro type="link" size="small" className="p-0 text-tech-blue" onClick={() => navigate(`/training/${record.key}`)}>详情</ButtonPro>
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
                <a onClick={() => navigate(`/training/${record.key}?type=evaluation`)} className="font-medium text-tech-blue hover:underline cursor-pointer">{text}</a>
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
                return <Badge status={color as any} text={status} />;
            }
        },
        { title: '待评测模型', dataIndex: 'model', key: 'model' },
        { title: '测试集', dataIndex: 'dataset', key: 'dataset' },
        { title: '关键指标', dataIndex: 'metric', key: 'metric' },
        { title: '完成时间', dataIndex: 'completedAt', key: 'completedAt' },
        {
            title: '操作',
            key: 'action',
            render: () => (
                <Space size="middle">
                    <ButtonPro type="link" size="small" className="p-0 text-tech-blue">报告</ButtonPro>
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
                            训练与评估
                        </span>
                        <div className="flex bg-gray-100/80 p-1 rounded-lg">
                            <div
                                className={`cursor-pointer px-4 py-1 rounded-md text-sm transition-all ${activeTab === 'training' ? 'bg-white text-tech-blue font-semibold shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                onClick={() => setActiveTab('training')}
                            >
                                <ExperimentOutlined className="mr-2" />训练任务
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
                        <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => navigate('/training/new')} gradient>
                            新建任务
                        </ButtonPro>
                    </Space>
                }
            >
                {activeTab === 'training' ? (
                    <TablePro dataSource={trainingData} columns={columnsTraining} pagination={{ pageSize: 10 }} />
                ) : (
                    <TablePro dataSource={evaluationData} columns={columnsEvaluation} pagination={{ pageSize: 10 }} />
                )}
            </CardPro>
        </PageContainer>
    );
};

export default TrainingPage;
