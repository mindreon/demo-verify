import React from 'react';
import { Card, Table, Button, Tag, Space, Tooltip, Dropdown, Modal, Form, InputNumber, Typography, message } from 'antd';
import type { MenuProps } from 'antd';
import { CodeOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, PlusOutlined, LinkOutlined, SettingOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import JobConfigForm from '../components/features/JobConfigForm';
import type { JobConfigValues } from '../components/features/JobConfigForm';

const { Text } = Typography;

interface DevEnv {
    key: string;
    name: string;
    status: 'Running' | 'Stopped' | 'Pending';
    image: string;
    resources: string;
    uptime: string;
    endpoints: { type: 'Jupyter' | 'VSCode', url: string }[];
    ports: number[];
}

const data: DevEnv[] = [
    {
        key: '1',
        name: 'Dev-Llama3-Finetune',
        status: 'Running',
        image: 'pytorch:2.1.0-cuda12.1',
        resources: 'GPU: 1x A100',
        uptime: '2d 4h 12m',
        endpoints: [
            { type: 'Jupyter', url: 'https://jupyter-xxx.lab.com' },
            { type: 'VSCode', url: 'https://vscode-xxx.lab.com' }
        ],
        ports: [8080, 2222],
    },
    {
        key: '2',
        name: 'Exp-ResNet-Training',
        status: 'Stopped',
        image: 'tensorflow:2.13.0',
        resources: 'GPU: 2x T4',
        uptime: '-',
        endpoints: [],
        ports: [],
    },
    {
        key: '3',
        name: 'Data-Preprocessing-Job',
        status: 'Pending',
        image: 'python:3.10-slim',
        resources: 'CPU: 8 Cores',
        uptime: '0m',
        endpoints: [],
        ports: [],
    },
];

const DevEnvPage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
    const [form] = Form.useForm<JobConfigValues>();

    const handleCreate = () => {
        form.validateFields().then(values => {
            console.log('Received values:', values);
            message.success('创建环境任务已提交');
            setIsCreateModalOpen(false);
            form.resetFields();
        }).catch(info => {
            console.log('Validate Failed:', info);
        });
    };

    const columns: ColumnsType<DevEnv> = [
        {
            title: '环境名称',
            dataIndex: 'name',
            key: 'name',
            render: (text) => <Text strong>{text}</Text>,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                let color = 'default';
                if (status === 'Running') color = 'success';
                if (status === 'Pending') color = 'processing';
                return <Tag color={color}>{status}</Tag>;
            },
        },
        {
            title: '镜像',
            dataIndex: 'image',
            key: 'image',
        },
        {
            title: '资源',
            dataIndex: 'resources',
            key: 'resources',
        },
        {
            title: '运行时长',
            dataIndex: 'uptime',
            key: 'uptime',
        },
        {
            title: '快速连接',
            key: 'endpoints',
            render: (_, record) => (
                <Space size="middle">
                    {record.endpoints.map(ep => (
                        <Button
                            key={ep.type}
                            type="link"
                            icon={ep.type === 'VSCode' ? <CodeOutlined /> : <LinkOutlined />}
                            href={ep.url}
                            target="_blank"
                            disabled={record.status !== 'Running'}
                        >
                            {ep.type}
                        </Button>
                    ))}
                    {record.status === 'Running' && record.endpoints.length === 0 && <Text type="secondary" style={{ fontSize: 12 }}>暂无端口</Text>}
                </Space>
            ),
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => {
                const items: MenuProps['items'] = [
                    { key: 'ssh', label: '配置 SSH 端口', icon: <SettingOutlined />, onClick: () => setIsModalOpen(true) },
                    { type: 'divider' },
                    { key: 'delete', label: '删除环境', icon: <DeleteOutlined />, danger: true },
                ];

                return (
                    <Space size="small">
                        {record.status === 'Running' ? (
                            <Tooltip title="停止环境">
                                <Button type="text" icon={<PauseCircleOutlined />} />
                            </Tooltip>
                        ) : (
                            <Tooltip title="启动环境">
                                <Button type="text" icon={<PlayCircleOutlined />} disabled={record.status === 'Pending'} />
                            </Tooltip>
                        )}
                        <Dropdown menu={{ items }} trigger={['click']}>
                            <Button type="text" icon={<SettingOutlined />} />
                        </Dropdown>
                    </Space>
                )
            },
        },
    ];

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <Typography.Title level={2} style={{ margin: 0 }}>开发环境 (RayJob)</Typography.Title>
                        <Text type="secondary">管理您的交互式开发作业和 Jupyter/VSCode 实例</Text>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateModalOpen(true)}>新建环境</Button>
                </div>

                <Card bordered={false}>
                    <Table columns={columns} dataSource={data} pagination={false} />
                </Card>
            </Space>

            <Modal title="配置端口转发" open={isModalOpen} onOk={() => setIsModalOpen(false)} onCancel={() => setIsModalOpen(false)}>
                <Form layout="vertical">
                    <Form.Item label="SSH 端口暴露 (NodePort)" name="sshPort" extra="系统将自动分配一个 30000-32767 之间的端口映射到容器的 22 端口">
                        <Button>自动分配 SSH 端口</Button>
                    </Form.Item>
                    <Form.Item label="自定义端口映射 (Container Port -> Node Port)" name="customPort">
                        <Space>
                            <InputNumber placeholder="容器端口 (e.g. 8080)" style={{ width: 160 }} />
                            <InputNumber placeholder="节点端口 (选填)" style={{ width: 160 }} />
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="新建开发环境"
                open={isCreateModalOpen}
                onOk={handleCreate}
                onCancel={() => setIsCreateModalOpen(false)}
                width={800}
            >
                <JobConfigForm form={form} />
                <Typography.Title level={5} style={{ marginTop: 24 }}>特定配置 (SSH)</Typography.Title>
                <Form layout="vertical">
                    <Form.Item label="自动开启 SSH 服务" name="enableSSH">
                        <Button>已开启 (Default)</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default DevEnvPage;
