import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, Typography, Card, Empty } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

const ServiceList = () => {
    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(false);

    const loadServices = () => {
        setLoading(true);
        // Simulate network delay
        setTimeout(() => {
            try {
                const storedServices = localStorage.getItem('services');
                if (storedServices) {
                    setServices(JSON.parse(storedServices).reverse()); // Show newest first
                }
            } catch (e) {
                console.error("Failed to load services", e);
            } finally {
                setLoading(false);
            }
        }, 500);
    };

    useEffect(() => {
        loadServices();
    }, []);

    const columns = [
        {
            title: '服务名称',
            dataIndex: 'name',
            key: 'name',
            render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
        },
        {
            title: '类型',
            dataIndex: 'serviceType',
            key: 'serviceType',
            render: (type) => {
                let color = 'blue';
                let label = type;
                if (type === 'training') {
                    color = 'green';
                    label = '模型训练';
                } else if (type === 'inference') {
                    color = 'purple';
                    label = '模型推理';
                }
                return <Tag color={color}>{label}</Tag>;
            },
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                // Mock status based on random or time
                const statusValue = status || 'running';
                let color = 'processing';
                let text = '运行中';

                if (statusValue === 'stopped') {
                    color = 'default';
                    text = '已停止';
                } else if (statusValue === 'error') {
                    color = 'error';
                    text = '异常';
                } else if (statusValue === 'pending') {
                    color = 'warning';
                    text = '启动中';
                }

                return <Tag color={color}>{text}</Tag>;
            },
        },
        {
            title: '创建时间',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date) => new Date(date).toLocaleString(),
        },
        {
            title: '操作',
            key: 'action',
            render: () => (
                <Space size="middle">
                    <Button type="link" size="small">详情</Button>
                    <Button type="link" size="small" danger>删除</Button>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <Title level={3} style={{ margin: 0 }}>服务列表</Title>
                </div>
                <Space>
                    <Button icon={<ReloadOutlined />} onClick={loadServices}>刷新</Button>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/create-service')}>
                        新建服务
                    </Button>
                </Space>
            </div>

            <Card bordered={false} style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)', borderRadius: 12 }}>
                <Table
                    columns={columns}
                    dataSource={services}
                    rowKey="id"
                    loading={loading}
                    locale={{ emptyText: <Empty description="暂无服务，快去创建吧" /> }}
                />
            </Card>
        </div>
    );
};

export default ServiceList;
