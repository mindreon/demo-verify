import React from 'react';
import { Space, Badge } from 'antd';
import { PlusOutlined, ReloadOutlined, CodeOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons';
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
        status: 'Running',
        image: 'pytorch:2.1.0-cuda12.1',
        resources: 'GPU: 1x A100',
        uptime: '2d 4h 12m',
        user: 'admin',
        endpoints: [
            { type: 'Jupyter', url: 'https://jupyter-xxx.lab.com' },
            { type: 'VSCode', url: 'https://vscode-xxx.lab.com' }
        ],
    },
    {
        key: '2',
        name: 'Exp-ResNet-Training',
        group: 'Medical-Research',
        status: 'Stopped',
        image: 'tensorflow:2.13.0',
        resources: 'GPU: 2x T4',
        uptime: '-',
        user: 'dev_team',
        endpoints: [],
    },
    {
        key: '3',
        name: 'Data-Preprocessing-Job',
        group: 'CV-Team',
        status: 'Pending',
        image: 'python:3.10-slim',
        resources: 'CPU: 8 Cores',
        uptime: '0m',
        user: 'researcher_1',
        endpoints: [],
    },
];

const DevEnvPage: React.FC = () => {
    const navigate = useNavigate();

    const columns = [
        {
            title: '环境名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string) => <a href="#" className="font-medium text-tech-blue hover:underline">{text}</a>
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
                if (status === 'Stopped') color = 'default';
                if (status === 'Pending') color = 'warning';
                return <Badge status={color as any} text={status} />;
            }
        },
        { title: '镜像', dataIndex: 'image', key: 'image' },
        { title: '资源', dataIndex: 'resources', key: 'resources' },
        { title: '运行时长', dataIndex: 'uptime', key: 'uptime' },
        { title: '创建者', dataIndex: 'user', key: 'user' },
        {
            title: '快速连接',
            key: 'endpoints',
            render: (_: unknown, record: typeof devEnvData[0]) => (
                <Space size="small">
                    {record.endpoints.map(ep => (
                        <ButtonPro
                            key={ep.type}
                            type="link"
                            size="small"
                            icon={<CodeOutlined />}
                            disabled={record.status !== 'Running'}
                            className="p-0"
                        >
                            {ep.type}
                        </ButtonPro>
                    ))}
                    {record.status === 'Running' && record.endpoints.length === 0 && (
                        <span className="text-gray-400 text-xs">暂无端口</span>
                    )}
                </Space>
            ),
        },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: typeof devEnvData[0]) => (
                <Space size="middle">
                    {record.status === 'Running' ? (
                        <ButtonPro type="link" size="small" icon={<PauseCircleOutlined />} className="p-0 text-gray-500">
                            停止
                        </ButtonPro>
                    ) : (
                        <ButtonPro type="link" size="small" icon={<PlayCircleOutlined />} className="p-0 text-tech-blue" disabled={record.status === 'Pending'}>
                            启动
                        </ButtonPro>
                    )}
                    <ButtonPro type="link" size="small" icon={<SettingOutlined />} className="p-0 text-gray-500">
                        配置
                    </ButtonPro>
                    <ButtonPro type="link" size="small" danger icon={<DeleteOutlined />} className="p-0">
                        删除
                    </ButtonPro>
                </Space>
            ),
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
