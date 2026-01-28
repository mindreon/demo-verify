
import React, { useState } from 'react';
import { Space, Badge, Dropdown } from 'antd';
import { PlusOutlined, ReloadOutlined, ExperimentOutlined, DashboardOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';

// Mock Data for Training Jobs
const trainingData = [
    {
        key: '1',
        name: 'Llama2-7b-FineTune',
        group: 'NLP-Team',
        status: 'Running',
        replicas: 2,
        replicaDetail: ['Running', 'Running'],
        image: 'llama2-7b-train:v1',
        baseModel: 'Llama2-7b',
        dataset: 'alpaca-zh',
        resources: 'GPU: 8x A100',
        user: 'admin',
        createdAt: '2023-10-25 09:00:00'
    },
    {
        key: '2',
        name: 'ChatGLM3-LoRA',
        group: 'NLP-Team',
        status: 'Completed',
        replicas: 1,
        image: 'chatglm3-lora:v2',
        baseModel: 'ChatGLM3-6b',
        dataset: 'identity-dataset',
        resources: 'GPU: 2x A100', // Mock
        user: 'dev_team',
        createdAt: '2023-10-26 10:30:00'
    },
    {
        key: '3',
        name: 'Baichuan2-SFT',
        group: 'Medical-Research',
        status: 'Failed',
        replicas: 1,
        image: 'baichuan2-sft:v1',
        baseModel: 'Baichuan2-13b',
        dataset: 'medical-dialogue',
        resources: 'GPU: 4x A100', // Mock
        user: 'researcher_1',
        createdAt: '2023-10-27 15:45:00'
    },
];

// Mock Data for Evaluation Jobs (Fixed: Added missing data)
const evaluationData = [
    {
        key: 'e1',
        name: 'Llama2-Eval-MMLU',
        group: 'NLP-Team',
        status: 'Completed',
        replicas: 1,
        image: 'eval-harness:v1',
        model: 'Llama2-7b-FineTune',
        dataset: 'MMLU',
        resources: 'GPU: 1x A100',
        user: 'admin',
        createdAt: '2023-10-28 10:00:00'
    }
];

const TrainingPage: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('training');

    const renderStatus = (status: string, replicas: number, detail?: string[]) => {
        const getStatusColor = (s: string) => {
            if (s === 'Running') return 'processing';
            if (s === 'Completed') return 'success';
            if (s === 'Failed' || s === 'Error') return 'error';
            if (s === 'Pending') return 'warning';
            return 'default';
        };

        const dots = [];
        const limit = Math.min(replicas || 1, 5);
        for (let i = 0; i < limit; i++) {
            const specificStatus = detail && detail[i] ? detail[i] : status;
            const color = getStatusColor(specificStatus);
            dots.push(<Badge key={i} status={color as any} />);
        }

        return (
            <Space size={2}>
                {dots}
                <span className="ml-1">{status}</span>
            </Space>
        );
    };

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
            render: (status: string, record: any) => renderStatus(status, record.replicas)
        },
        {
            title: '实例数',
            dataIndex: 'replicas',
            key: 'replicas',
            render: (replicas: number, record: any) => {
                if (!replicas || replicas <= 1) return replicas || 1;

                const details = record.replicaDetail || Array(replicas).fill(record.status || 'Running');

                const items = details.map((status: string, idx: number) => {
                    let badgeStatus = 'default';
                    if (status === 'Running' || status === 'Healthy') badgeStatus = 'processing';
                    else if (status === 'Pending') badgeStatus = 'warning';
                    else if (status === 'Error' || status === 'Failed') badgeStatus = 'error';
                    else if (status === 'Completed') badgeStatus = 'success';

                    return {
                        key: `${idx}`,
                        label: (
                            <div className="flex items-center justify-between gap-3 min-w-[120px]">
                                <span className="font-mono text-gray-600">Worker-{idx}</span>
                                <Badge status={badgeStatus as any} text={status} />
                            </div>
                        )
                    };
                });

                return (
                    <Dropdown menu={{ items }} placement="bottom">
                        <span className="cursor-pointer font-medium text-tech-blue bg-blue-50 px-2 py-0.5 rounded border border-blue-100 hover:bg-blue-100 transition-colors">
                            {replicas} ▾
                        </span>
                    </Dropdown>
                );
            }
        },
        { title: '镜像', dataIndex: 'image', key: 'image' },
        { title: '基础模型', dataIndex: 'baseModel', key: 'baseModel' },
        { title: '数据集', dataIndex: 'dataset', key: 'dataset', render: (text: string) => <span className="text-gray-500">{text}</span> },
        { title: '资源', dataIndex: 'resources', key: 'resources' },
        { title: '创建者', dataIndex: 'user', key: 'user' },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: any) => {
                const isRunning = record.status === 'Running' || record.status === 'Pending';

                const items = [
                    {
                        key: 'delete',
                        label: '删除',
                        icon: <DeleteOutlined />,
                        danger: true,
                        disabled: isRunning,
                    },
                    {
                        key: 'more',
                        label: '更多',
                    }
                ];

                return (
                    <Space size="small">
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<PlayCircleOutlined />}
                            className="p-0 text-tech-blue"
                            disabled={record.status === 'Running'}
                        >
                            启动
                        </ButtonPro>
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<PauseCircleOutlined />}
                            className="p-0 text-gray-500"
                            disabled={record.status !== 'Running'}
                        >
                            停止
                        </ButtonPro>
                        <Dropdown menu={{ items }} trigger={['click']}>
                            <ButtonPro type="text" size="small" icon={<SettingOutlined />} className="p-0 text-gray-500" />
                        </Dropdown>
                    </Space>
                );
            },
        },
    ];

    const columnsEvaluation = [
        {
            title: '评估任务',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: any) => (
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
            render: (status: string, record: any) => renderStatus(status, record.replicas)
        },
        {
            title: '实例数',
            dataIndex: 'replicas',
            key: 'replicas',
            render: (replicas: number, record: any) => {
                if (!replicas || replicas <= 1) return replicas || 1;

                const details = record.replicaDetail || Array(replicas).fill(record.status || 'Running');

                const items = details.map((status: string, idx: number) => {
                    let badgeStatus = 'default';
                    if (status === 'Running' || status === 'Healthy') badgeStatus = 'processing';
                    else if (status === 'Pending') badgeStatus = 'warning';
                    else if (status === 'Error' || status === 'Failed') badgeStatus = 'error';
                    else if (status === 'Completed') badgeStatus = 'success';

                    return {
                        key: `${idx}`,
                        label: (
                            <div className="flex items-center justify-between gap-3 min-w-[120px]">
                                <span className="font-mono text-gray-600">Worker-{idx}</span>
                                <Badge status={badgeStatus as any} text={status} />
                            </div>
                        )
                    };
                });

                return (
                    <Dropdown menu={{ items }} placement="bottom">
                        <span className="cursor-pointer font-medium text-tech-blue bg-blue-50 px-2 py-0.5 rounded border border-blue-100 hover:bg-blue-100 transition-colors">
                            {replicas} ▾
                        </span>
                    </Dropdown>
                );
            }
        },
        { title: '镜像', dataIndex: 'image', key: 'image' },
        { title: '基础模型', dataIndex: 'model', key: 'model' }, // Map 'model' contextually
        { title: '数据集', dataIndex: 'dataset', key: 'dataset' },
        { title: '资源', dataIndex: 'resources', key: 'resources' },
        { title: '创建者', dataIndex: 'user', key: 'user' },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: any) => {
                // Determine if any replica is effectively running
                // Status could be complex, simplifying for UI logic:
                // If status implies activity (Running, Pending, Mixed usually means something is up), disable delete.
                const isRunning = record.status === 'Running' || record.status === 'Mixed' || record.status === 'Pending';

                const items = [
                    {
                        key: 'delete',
                        label: '删除',
                        icon: <DeleteOutlined />,
                        danger: true,
                        disabled: isRunning,
                    },
                    {
                        key: 'more',
                        label: '更多',
                    }
                ];

                return (
                    <Space size="small">
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<PlayCircleOutlined />}
                            className="p-0 text-tech-blue"
                            disabled={record.status === 'Running'}
                        >
                            启动
                        </ButtonPro>
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<PauseCircleOutlined />}
                            className="p-0 text-gray-500"
                            disabled={record.status === 'Stopped' || record.status === 'Completed' || record.status === 'Failed'}
                        >
                            停止
                        </ButtonPro>
                        <Dropdown menu={{ items }} trigger={['click']}>
                            <ButtonPro type="text" size="small" icon={<SettingOutlined />} className="p-0 text-gray-500" />
                        </Dropdown>
                    </Space>
                );
            },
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
