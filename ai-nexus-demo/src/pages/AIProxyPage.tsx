import React from 'react';
import { Card, Table, Tag, Button, Row, Col, Typography, Input, List, Statistic } from 'antd';
import { SearchOutlined, RetweetOutlined, BarChartOutlined, FileTextOutlined, GlobalOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const AIProxyPage: React.FC = () => {
    return (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Title level={2}>AI Proxy 网关管理</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>统一流量入口，支持灰度转发、A/B 测试分流及全链路日志</Text>

            <Row gutter={24}>
                <Col span={16}>
                    <Card title="流量转发规则 (Routing Rules)" bordered={false}>
                        <div style={{ marginBottom: 16 }}>
                            <Input placeholder="搜索规则..." style={{ width: 300 }} suffix={<SearchOutlined />} />
                            <Button type="primary" style={{ float: 'right' }}>新建规则</Button>
                        </div>
                        <Table
                            columns={[
                                { title: '规则名称', dataIndex: 'name', render: (t) => <Text strong>{t}</Text> },
                                { title: '匹配路径', dataIndex: 'path', render: (t) => <Tag color="blue">{t}</Tag> },
                                {
                                    title: '转发目标', dataIndex: 'targets', render: (targets: any[]) => (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                            {targets.map((t, i) => (
                                                <div key={i}>
                                                    <Tag>{t.service}</Tag>
                                                    <Text type="secondary" style={{ fontSize: 12 }}>({t.weight}%)</Text>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                },
                                { title: '状态', dataIndex: 'status', render: (s) => <Tag color={s === 'Active' ? 'success' : 'default'}>{s}</Tag> },
                                { title: '操作', render: () => <Button type="link">配置</Button> },
                            ]}
                            dataSource={[
                                {
                                    key: '1', name: 'Llama2-Chat-Route', path: '/v1/chat/completions', status: 'Active',
                                    targets: [{ service: 'svc-llama2-v1 (Stable)', weight: 80 }, { service: 'svc-llama2-v2 (Gray)', weight: 20 }]
                                },
                                {
                                    key: '2', name: 'Stable-Diffusion-Gen', path: '/v1/images/generations', status: 'Active',
                                    targets: [{ service: 'svc-sdxl-prod', weight: 100 }]
                                }
                            ]}
                            pagination={false}
                        />
                    </Card>
                </Col>

                <Col span={8}>
                    {/* Monitoring & Storage */}
                    <Card title="监控与存储" bordered={false} style={{ marginBottom: 24 }}>
                        <List
                            itemLayout="horizontal"
                            dataSource={[
                                { title: '推理数据存储', desc: 'Request/Response Log', icon: <FileTextOutlined />, status: 'Enabled' },
                                { title: 'Token 计费统计', desc: 'Usage Metrics', icon: <BarChartOutlined />, status: 'Enabled' },
                                { title: '全球加速', desc: 'CDN Acceleration', icon: <GlobalOutlined />, status: 'Disabled' },
                            ]}
                            renderItem={(item) => (
                                <List.Item actions={[<Tag color={item.status === 'Enabled' ? 'green' : 'default'}>{item.status}</Tag>]}>
                                    <List.Item.Meta
                                        avatar={<div style={{ background: '#f0f0f0', padding: 8, borderRadius: 6 }}>{item.icon}</div>}
                                        title={item.title}
                                        description={item.desc}
                                    />
                                </List.Item>
                            )}
                        />
                    </Card>

                    <Card title="实时流量概况" bordered={false}>
                        <Statistic title="Total Requests (24h)" value={128930} prefix={<RetweetOutlined />} />
                        <Row gutter={16} style={{ marginTop: 16 }}>
                            <Col span={12}>
                                <Statistic title="QPS" value={145} valueStyle={{ fontSize: 18 }} />
                            </Col>
                            <Col span={12}>
                                <Statistic title="Avg Latency" value={230} suffix="ms" valueStyle={{ fontSize: 18, color: '#faad14' }} />
                            </Col>
                        </Row>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default AIProxyPage;
