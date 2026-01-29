import React from 'react';
import { Space, Badge, Dropdown } from 'antd';
import { PlusOutlined, ReloadOutlined, DashboardOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';

// Mock Data for Evaluation Jobs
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
        createdAt: '2026-01-28 10:00:00',
        accuracy: '85.4%'
    },
    {
        key: 'e2',
        name: 'Qwen2-Eval-CMMLU',
        group: 'NLP-Team',
        status: 'Running',
        replicas: 2,
        replicaDetail: ['Running', 'Running'],
        image: 'eval-harness:v2',
        model: 'Qwen2-7b-LoRA',
        dataset: 'CMMLU',
        resources: 'GPU: 2x A100',
        user: 'admin',
        createdAt: '2026-01-29 09:00:00',
        accuracy: '-'
    },
    {
        key: 'e3',
        name: 'ChatGLM3-Eval-CEval',
        group: 'Research-Team',
        status: 'Failed',
        replicas: 1,
        image: 'eval-harness:v1',
        model: 'ChatGLM3-6b',
        dataset: 'C-Eval',
        resources: 'GPU: 1x A100',
        user: 'researcher_1',
        createdAt: '2026-01-27 14:30:00',
        accuracy: '-'
    },
    {
        key: 'e4',
        name: 'Baichuan2-Eval-GSM8K',
        group: 'Math-Team',
        status: 'Pending',
        replicas: 1,
        image: 'eval-harness:v2',
        model: 'Baichuan2-13b',
        dataset: 'GSM8K',
        resources: 'GPU: 2x A100',
        user: 'math_expert',
        createdAt: '2026-01-29 08:00:00',
        accuracy: '-'
    },
];

const EvaluationPage: React.FC = () => {
    const navigate = useNavigate();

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

    const columns = [
        {
            title: '评估任务',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: typeof evaluationData[0]) => (
                <a onClick={() => navigate(`/evaluation/${record.key}`)} className="font-medium text-tech-blue hover:underline cursor-pointer">{text}</a>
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
            render: (status: string, record: any) => renderStatus(status, record.replicas, record.replicaDetail)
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
        { title: '评估模型', dataIndex: 'model', key: 'model' },
        { title: '评估数据集', dataIndex: 'dataset', key: 'dataset' },
        {
            title: '准确率',
            dataIndex: 'accuracy',
            key: 'accuracy',
            render: (text: string) => (
                <span className={text !== '-' ? 'font-bold text-green-600' : 'text-gray-400'}>{text}</span>
            )
        },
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
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-purple to-tech-blue">
                            <DashboardOutlined className="mr-2 text-tech-purple" />
                            评估任务
                        </span>
                    </div>
                }
                extra={
                    <Space>
                        <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
                        <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => navigate('/evaluation/new')} gradient>
                            新建评估
                        </ButtonPro>
                    </Space>
                }
            >
                <TablePro dataSource={evaluationData} columns={columns} pagination={{ pageSize: 10 }} storageKey="evaluation" />
            </CardPro>
        </PageContainer>
    );
};

export default EvaluationPage;
