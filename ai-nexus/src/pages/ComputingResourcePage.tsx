import React from 'react';
import { Tabs, Table, Tag, Card, Progress, Row, Col, Typography, Space, Badge } from 'antd';
import { HddOutlined, AppstoreOutlined, DashboardOutlined } from '@ant-design/icons';
import { mockNodes, mockResourcePools } from '../data/mockResources';
import ResourcePoolCard from '../components/common/ResourcePoolCard';
import type { NodeInfo } from '../types/resource';

const { Title, Text } = Typography;

const NodeList: React.FC = () => {
    const columns = [
        {
            title: '节点名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string) => <Text strong>{text}</Text>,
        },
        {
            title: 'IP地址',
            dataIndex: 'ip',
            key: 'ip',
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Badge
                    status={status === 'Ready' ? 'success' : 'error'}
                    text={status === 'Ready' ? '就绪' : '未就绪'}
                />
            ),
        },
        {
            title: '资源使用',
            dataIndex: 'resources',
            key: 'resources',
            width: 300,
            render: (resources: NodeInfo['resources']) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {resources.map((res, idx) => {
                        const percent = Math.round((res.used / res.total) * 100);
                        let color = '#108ee9'; // Default blue for standard resources

                        // Check for accelerator types (usually contain domain-like structure or specific names)
                        const isAccelerator = res.type.includes('.com/') || res.type === 'nvidia.com/gpu' || res.type.includes('Ascend');

                        if (isAccelerator) color = '#52c41a'; // Green for accelerators

                        return (
                            <div key={idx} style={{ fontSize: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>{res.type} {res.model}</span>
                                    <span>{res.used}/{res.total} {res.unit}</span>
                                </div>
                                <Progress percent={percent} size="small" strokeColor={color} />
                            </div>
                        );
                    })}
                </div>
            ),
        },
        {
            title: '标签',
            dataIndex: 'labels',
            key: 'labels',
            render: (labels: NodeInfo['labels']) => (
                <>
                    {labels.map((label) => (
                        <Tag key={label.key} color="blue">
                            {label.key}={label.value}
                        </Tag>
                    ))}
                </>
            ),
        },
    ];

    return (
        <Card className="shadow-md rounded-xl border-0">
            <div className="mb-4">
                <Title level={4}>集群节点</Title>
                <Text type="secondary">查看集群中所有注册节点的信息。</Text>
            </div>
            <Table
                dataSource={mockNodes}
                columns={columns}
                rowKey="name"
                pagination={false}
            />
        </Card>
    );
};

const ResourcePools: React.FC = () => {
    return (
        <div>
            <div className="mb-6">
                <Title level={4}>资源池</Title>
                <Text type="secondary">管理和监控不同资源池的配额使用情况。</Text>
            </div>
            <Row gutter={[24, 24]}>
                {mockResourcePools.map((pool) => (
                    <Col xs={24} lg={12} xl={8} key={pool.id}>
                        <ResourcePoolCard pool={pool} hoverable={false} />
                    </Col>
                ))}
            </Row>
        </div>
    );
};

const ComputingResourcePage: React.FC = () => {
    const items = [
        {
            key: 'nodes',
            label: (
                <span>
                    <HddOutlined />
                    节点列表
                </span>
            ),
            children: <NodeList />,
        },
        {
            key: 'pools',
            label: (
                <span>
                    <DashboardOutlined />
                    资源池
                </span>
            ),
            children: <ResourcePools />,
        },
    ];

    return (
        <div className="p-6">
            <div className="mb-6">
                <Title level={2}>计算资源</Title>
                <Text type="secondary">监控集群节点和资源池配额。</Text>
            </div>

            <Tabs defaultActiveKey="nodes" items={items} type="card" />
        </div>
    );
};

export default ComputingResourcePage;
