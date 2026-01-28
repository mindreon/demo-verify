import React, { useState } from 'react';
import { Space, Badge, Dropdown } from 'antd';
import { PlusOutlined, ReloadOutlined, ExperimentOutlined, DashboardOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';

// Mock Data for Fine-tuning Jobs
const finetuneData = [
    {
        key: '1',
        name: 'Qwen2-7b-LoRA',
        group: 'NLP-Team',
        status: 'Running',
        replicas: 1,
        image: 'qwen2-7b-lora:v1',
        baseModel: 'Qwen2-7b',
        dataset: 'custom-sft-data',
        resources: 'GPU: 1x A100',
        user: 'admin',
        createdAt: '2023-10-24 12:00:00'
    },
    {
        key: '2',
        name: 'Llama3-QLoRA-Medical',
        group: 'Medical-Research',
        status: 'Completed',
        replicas: 2,
        image: 'llama3-qlora:v3',
        baseModel: 'Llama3-8b',
        dataset: 'medical-qa',
        resources: 'GPU: 4x T4',
        user: 'researcher_1',
        createdAt: '2023-10-25 16:20:00'
    },
    {
        key: '3',
        name: 'ChatGLM4-Full-FT',
        group: 'NLP-Team',
        status: 'Failed',
        replicas: 1,
        image: 'chatglm4-ft:v1',
        baseModel: 'ChatGLM4-9b',
        dataset: 'identity-dataset',
        resources: 'GPU: 8x A100',
        user: 'dev_team',
        createdAt: '2023-10-26 09:10:00'
    },
];

// Mock Data for Evaluation Jobs
// Adapting evaluation data
const evaluationData = [
    {
        key: '1',
        name: 'Qwen2-Eval-C-Eval',
        group: 'NLP-Team',
        status: 'Completed',
        replicas: 1,
        image: 'eval-tool:v2',
        model: 'Qwen2-7b-LoRA-v1', // Base Model
        dataset: 'c-eval',
        resources: 'GPU: 1x A100',
        user: 'admin',
        createdAt: '2023-10-26 10:00:00',
        metric: 'Accuracy: 82.3%'
    },
    // ...
];

const FineTunePage: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('finetune');

    const renderStatus = (status: string, replicas: number) => {
        let color = 'default';
        if (status === 'Running') color = 'processing';
        if (status === 'Completed') color = 'success';
        if (status === 'Failed') color = 'error';
        if (status === 'Pending') color = 'warning';

        const dots = [];
        const limit = Math.min(replicas || 1, 5);
        for (let i = 0; i < limit; i++) {
            dots.push(<Badge key={i} status={color as any} />);
        }

        return (
            <Space size={2}>
                {dots}
                <span className="ml-1">{status}</span>
            </Space>
        );
    };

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
        { title: '待评测模型', dataIndex: 'model', key: 'model' },
        { title: '测试集', dataIndex: 'dataset', key: 'dataset' },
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
