import React from 'react';
import { Space, Badge, Dropdown, Tooltip, ConfigProvider } from 'antd';
import { PlusOutlined, ReloadOutlined, CodeOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, SettingOutlined, PoweroffOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';

// Mock Data for Dev Environments
const devEnvData = [
    {
        key: '1',
        name: 'Dev-Llama3-Finetune',
        group: 'NLP-Team',
        status: 'Mixed',
        replicas: 4,
        replicaDetail: ['Running', 'Running', 'Error', 'Pending'],
        image: 'pytorch:2.1.0-cuda12.1',
        resources: 'GPU: 1x A100',
        user: 'admin',
        createdAt: '2023-10-20 10:00:00',
        endpoints: [
            { type: 'Jupyter', url: 'https://jupyter-xxx.lab.com', instanceIdx: 0 },
            { type: 'VSCode', url: 'https://vscode-xxx.lab.com', instanceIdx: 0 },
            { type: 'SSH', url: 'ssh://10.244.1.6', instanceIdx: 1 },
            { type: 'Monitor', url: 'http://monitor-xxx.lab.com', instanceIdx: 2 }
        ],
    },
    {
        key: '2',
        name: 'Exp-ResNet-Training',
        group: 'Medical-Research',
        status: 'Stopped',
        replicas: 1,
        image: 'tensorflow:2.13.0',
        resources: 'GPU: 2x T4',
        user: 'dev_team',
        createdAt: '2023-10-21 14:30:00',
        endpoints: [],
    },
    {
        key: '3',
        name: 'Data-Preprocessing-Job',
        group: 'CV-Team',
        status: 'Pending',
        replicas: 1,
        image: 'python:3.10-slim',
        resources: 'CPU: 8 Cores',
        user: 'researcher_1',
        createdAt: '2023-10-22 09:15:00',
        endpoints: [],
    },
    {
        key: '4',
        name: 'Single-Debug-Env',
        group: 'Algorithm-Team',
        status: 'Running',
        replicas: 1,
        image: 'pytorch:2.0-cpu',
        resources: 'CPU: 4 Cores',
        user: 'algo_dev',
        createdAt: '2023-10-23 11:20:00',
        endpoints: [
            { type: 'Terminal', url: 'https://term-xxx.lab.com', instanceIdx: 0 },
            { type: 'TensorBoard', url: 'https://tb-xxx.lab.com', instanceIdx: 0 }
        ],
    },
];

const DevEnvPage: React.FC = () => {
    const navigate = useNavigate();

    const renderStatus = (status: string, replicas: number, detail?: string[]) => {
        const getStatusColor = (s: string) => {
            if (s === 'Running' || s === 'Healthy') return 'processing';
            if (s === 'Stopped') return 'default';
            if (s === 'Pending') return 'warning';
            if (s === 'Error' || s === 'Failed') return 'error';
            if (s === 'Completed') return 'success';
            return 'default';
        };

        // Render dots based on replicas (limited to avoid UI clutter, e.g. max 5 dots)
        const dots = [];
        const limit = Math.min(replicas, 5);
        for (let i = 0; i < limit; i++) {
            // Use detail if available, otherwise fallback to aggregate status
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
            title: '环境名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: typeof devEnvData[0]) => (
                <a onClick={() => navigate(`/development/${record.key}`)} className="font-medium text-tech-blue hover:underline cursor-pointer">{text}</a>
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
            render: (status: string, record: any) => renderStatus(status, record.replicas || 1, record.replicaDetail)
        },
        {
            title: '实例数',
            dataIndex: 'replicas',
            key: 'replicas',
            render: (replicas: number, record: any) => {
                if (!replicas || replicas <= 1) return replicas || 1;

                // Mock details if not exists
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
                            <div className="flex items-center justify-between gap-3 min-w-[200px]">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-gray-600">Worker-{idx}</span>
                                    <Badge status={badgeStatus as any} text={status} />
                                </div>
                                <Space size={2} onClick={(e) => e.stopPropagation()}>
                                    <Tooltip title="Start Instance">
                                        <ButtonPro
                                            type="text"
                                            size="small"
                                            className="text-gray-400 hover:text-green-500"
                                            icon={<PlayCircleOutlined />}
                                            disabled={status === 'Running' || status === 'Pending'}
                                            onClick={(e: React.MouseEvent) => { e.stopPropagation(); /* Handle Start */ }}
                                        />
                                    </Tooltip>
                                    <Tooltip title="Stop Instance">
                                        <ButtonPro
                                            type="text"
                                            size="small"
                                            className="text-gray-400 hover:text-red-500"
                                            icon={<PauseCircleOutlined />}
                                            disabled={status === 'Stopped'}
                                            onClick={(e: React.MouseEvent) => { e.stopPropagation(); /* Handle Stop */ }}
                                        />
                                    </Tooltip>
                                </Space>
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
        { title: '资源', dataIndex: 'resources', key: 'resources' },
        {
            title: '快速连接',
            key: 'endpoints',
            render: (_: unknown, record: typeof devEnvData[0]) => {
                if (!record.endpoints || record.endpoints.length === 0) {
                    return <span className="text-gray-400 text-xs">-</span>;
                }

                if (record.status !== 'Running' && record.status !== 'Mixed') {
                    return <span className="text-gray-400 text-xs">-</span>;
                }

                // Group endpoints by instance
                const grouped = record.endpoints.reduce((acc: any, ep: any) => {
                    const idx = ep.instanceIdx !== undefined ? ep.instanceIdx : 0;
                    if (!acc[idx]) acc[idx] = [];
                    acc[idx].push(ep);
                    return acc;
                }, {});

                const instanceKeys = Object.keys(grouped);
                const isMultiInstance = instanceKeys.length > 1 || (record.replicas && record.replicas > 1);

                // If single instance, show inline buttons
                if (!isMultiInstance && instanceKeys.length <= 1) {
                    return (
                        <Space size="small">
                            {record.endpoints.map((ep, i) => {
                                let icon = <CodeOutlined />;
                                if (ep.type === 'Jupyter') icon = <img src="/icons/jupyter.png" alt="Jupyter" className="w-4 h-4 object-contain" />;
                                else if (ep.type === 'VSCode') icon = <img src="/icons/vscode.png" alt="VSCode" className="w-4 h-4 object-contain" />;
                                else if (ep.type === 'Monitor' || ep.type === 'TensorBoard') icon = <img src="/icons/monitor.png" alt="Monitor" className="w-4 h-4 object-contain" />;

                                return (
                                    <ButtonPro
                                        key={i}
                                        type="link"
                                        size="small"
                                        icon={typeof icon !== 'string' && icon.type === 'img' ? null : icon}
                                        className="p-0 flex items-center gap-1"
                                        onClick={() => window.open(ep.url, '_blank')}
                                    >
                                        {icon.type === 'img' ? icon : null}
                                        {ep.type}
                                    </ButtonPro>
                                );
                            })}
                        </Space>
                    );
                }

                // Multi-instance: Dropdown
                const items = instanceKeys.map(key => {
                    const eps = grouped[key];
                    const instanceName = `Worker-${key}`;

                    return {
                        key: `inst-${key}`,
                        label: (
                            <div className="flex flex-col gap-1 min-w-[150px]">
                                <div className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-0.5 rounded border border-gray-100 w-fit mb-1">
                                    {instanceName}
                                </div>
                                <div className="flex flex-col gap-1 pl-2">
                                    {eps.map((ep: any, i: number) => {
                                        // Determine Icon
                                        let icon = <CodeOutlined className="text-xs" />;
                                        if (ep.type === 'Jupyter') icon = <img src="/icons/jupyter.png" alt="Jupyter" className="w-4 h-4 object-contain" />;
                                        else if (ep.type === 'VSCode') icon = <img src="/icons/vscode.png" alt="VSCode" className="w-4 h-4 object-contain" />;
                                        else if (ep.type === 'Monitor' || ep.type === 'TensorBoard') icon = <img src="/icons/monitor.png" alt="Monitor" className="w-4 h-4 object-contain" />;

                                        return (
                                            <a
                                                key={i}
                                                className="text-gray-700 hover:text-tech-blue hover:bg-gray-50 text-sm flex items-center gap-2 py-1.5 px-2 rounded transition-colors"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    window.open(ep.url, '_blank');
                                                }}
                                            >
                                                {icon}
                                                <span>{ep.type}</span>
                                            </a>
                                        );
                                    })}
                                </div>
                            </div>
                        )
                    };
                });

                return (
                    <Dropdown menu={{ items }} placement="bottomRight" arrow>
                        <ButtonPro type="link" size="small" className="text-tech-blue">
                            快速连接 ▾
                        </ButtonPro>
                    </Dropdown>
                );
            },
        },
        { title: '创建者', dataIndex: 'user', key: 'user' },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: any) => {
                const isRunning = record.status === 'Running' || record.status === 'Mixed' || record.status === 'Pending';

                const items = [
                    {
                        key: 'start',
                        label: '启动',
                        icon: <PlayCircleOutlined />,
                        disabled: record.status === 'Running',
                    },
                    {
                        key: 'stop',
                        label: '停止',
                        icon: <PauseCircleOutlined />,
                        disabled: record.status === 'Stopped',
                    },
                    {
                        key: 'delete',
                        label: '删除',
                        icon: <DeleteOutlined />,
                        danger: true,
                        disabled: isRunning, // Disabled if any instance is running/pending
                    },
                    {
                        key: 'more',
                        label: '更多',
                    }
                ];

                return (
                    <Dropdown menu={{ items }} trigger={['click']}>
                        <ButtonPro type="text" icon={<SettingOutlined />} />
                    </Dropdown>
                );
            },
        },
    ];

    return (
        <PageContainer maxWidth="max-w-full">
            <CardPro
                className="min-h-[600px] shadow-sm"
                title={
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                        开发环境
                    </span>
                }
                extra={
                    <Space>
                        <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
                        <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => navigate('/development/new')} gradient>
                            新建环境
                        </ButtonPro>
                    </Space>
                }
            >
                <TablePro dataSource={devEnvData} columns={columns} pagination={{ pageSize: 10 }} />
            </CardPro>
        </PageContainer>
    );
};

export default DevEnvPage;
