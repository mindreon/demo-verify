import React from 'react';
import { Space, Badge, Dropdown } from 'antd';
import { PlusOutlined, ReloadOutlined, RocketOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';

// Mock Data for Inference Services
const data = [
    {
        key: '1',
        name: 'Llama2-Chat-Prod',
        group: 'AIGC-Prod',
        status: 'Healthy',
        replicas: 4,
        replicaDetail: ['Healthy', 'Healthy', 'Healthy', 'Healthy'],
        image: 'llama2-chat:v1.2.0',
        resources: 'GPU: 4x A100',
        user: 'admin',
        createdAt: '2023-10-15 08:00:00',
        url: 'http://inference.ai-nexus.com/v1/chat/completions'
    },
    {
        key: '2',
        name: 'Stable-Diffusion-XL',
        group: 'Experimental',
        status: 'Mixed',
        replicas: 3,
        replicaDetail: ['Healthy', 'Scaling', 'Error'],
        image: 'sd-xl:v0.9.5',
        resources: 'GPU: 2x A100',
        user: 'researcher_2',
        createdAt: '2023-10-18 11:20:00',
        url: 'http://inference.ai-nexus.com/v1/images/generations'
    },
];

const InferencePage: React.FC = () => {
    const navigate = useNavigate();

    const renderStatus = (status: string, replicas: number, detail?: string[]) => {
        const getStatusColor = (s: string) => {
            if (s === 'Healthy' || s === 'Running') return 'success';
            if (s === 'Scaling') return 'processing';
            if (s === 'Stopped') return 'default';
            if (s === 'Pending') return 'warning';
            if (s === 'Error' || s === 'Failed') return 'error';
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
        { title: '服务名称', dataIndex: 'name', key: 'name', render: (t: string) => <a href="#" className="font-medium text-tech-blue hover:underline">{t}</a> },
        {
            title: '服务分组',
            dataIndex: 'group',
            key: 'group',
            render: (text: string) => <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded text-xs">{text}</span>
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (s: string, record: any) => renderStatus(s, record.replicas, record.replicaDetail)
        },
        { title: '实例数', dataIndex: 'replicas', key: 'replicas', render: (t: number) => `${t}` },
        { title: '镜像', dataIndex: 'image', key: 'image' },
        { title: '资源', dataIndex: 'resources', key: 'resources' },
        { title: '创建者', dataIndex: 'user', key: 'user' },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: any) => {
                const isRunning = record.status === 'Healthy' || record.status === 'Running' || record.status === 'Scaling' || record.status === 'Mixed' || record.status === 'Pending';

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
                            disabled={record.status === 'Healthy' || record.status === 'Running'}
                        >
                            启动
                        </ButtonPro>
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<PauseCircleOutlined />}
                            className="p-0 text-gray-500"
                            disabled={record.status === 'Stopped'}
                        >
                            停止
                        </ButtonPro>
                        <Dropdown menu={{ items }} trigger={['click']}>
                            <ButtonPro type="text" size="small" icon={<SettingOutlined />} className="p-0 text-gray-500" />
                        </Dropdown>
                    </Space>
                );
            }
        }
    ];

    return (
        <PageContainer maxWidth="max-w-full">
            <CardPro
                className="min-h-[600px] shadow-sm"
                title={
                    <div className="flex items-center gap-4">
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                            推理服务
                        </span>
                        <RocketOutlined className="text-tech-blue" />
                    </div>
                }
                extra={
                    <Space>
                        <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
                        <ButtonPro type="primary" icon={<PlusOutlined />} gradient onClick={() => navigate('/inference/new')}>
                            部署服务
                        </ButtonPro>
                    </Space>
                }
            >
                <TablePro dataSource={data} columns={columns} pagination={{ pageSize: 10 }} storageKey="inference" />
            </CardPro>
        </PageContainer>
    );
};

export default InferencePage;
