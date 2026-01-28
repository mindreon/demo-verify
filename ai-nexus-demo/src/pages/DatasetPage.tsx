import React from 'react';
import { Card, Table, Button, Tag, Space, Typography, Input, Row, Col, Breadcrumb, Descriptions } from 'antd';
import { DatabaseOutlined, SearchOutlined, EyeOutlined, FolderOpenOutlined } from '@ant-design/icons';
import { Link, Routes, Route, useParams, useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const datasets = [
    { key: '101', name: 'COCO-2017', type: 'Image', size: '18GB', items: '120k', format: 'JSON/JPG' },
    { key: '102', name: 'Alpaca-GPT4-En', type: 'Text', size: '50MB', items: '52k', format: 'JSONL' },
    { key: '103', name: 'ImageNet-1k', type: 'Image', size: '140GB', items: '1.2M', format: 'Tar' },
];

const DatasetList: React.FC = () => {
    const navigate = useNavigate();
    return (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                    <Title level={2} style={{ margin: 0 }}>数据集中心 (Datasets)</Title>
                    <Text type="secondary">管理训练和评估数据</Text>
                </div>
                <Space>
                    <Input placeholder="搜索数据集..." prefix={<SearchOutlined />} style={{ width: 200 }} />
                    <Button type="primary" icon={<DatabaseOutlined />}>导入数据集</Button>
                </Space>
            </div>

            <Card bordered={false}>
                <Table
                    dataSource={datasets}
                    columns={[
                        { title: '数据集名称', dataIndex: 'name', render: (t, r) => <a onClick={() => navigate(`/datasets/${r.key}`)}>{t}</a> },
                        { title: '类型', dataIndex: 'type', render: t => <Tag>{t}</Tag> },
                        { title: '数据量', dataIndex: 'items' },
                        { title: '大小', dataIndex: 'size' },
                        { title: '格式', dataIndex: 'format' },
                        { title: '操作', render: () => <Button type="link">预览</Button> }
                    ]}
                />
            </Card>
        </div>
    );
};

const DatasetDetail: React.FC = () => {
    const { id } = useParams();
    const ds = datasets.find(d => d.key === id) || datasets[0];

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Breadcrumb items={[
                { title: <Link to="/datasets">数据集中心</Link> },
                { title: ds.name }
            ]} style={{ marginBottom: 16 }} />

            <Row gutter={24}>
                <Col span={16}>
                    <Card title="数据概览" bordered={false} style={{ marginBottom: 24 }}>
                        <div style={{ padding: 40, textAlign: 'center', background: '#f5f5f5', borderRadius: 8 }}>
                            <EyeOutlined style={{ fontSize: 48, color: '#ccc', marginBottom: 16 }} />
                            <Title level={4}>Preview Not Available</Title>
                            <Text type="secondary">请挂载到开发环境后查看详细内容</Text>
                        </div>
                    </Card>
                </Col>
                <Col span={8}>
                    <Card title="数据集信息" bordered={false}>
                        <Descriptions column={1} bordered size="small">
                            <Descriptions.Item label="名称">{ds.name}</Descriptions.Item>
                            <Descriptions.Item label="类型">{ds.type}</Descriptions.Item>
                            <Descriptions.Item label="大小">{ds.size}</Descriptions.Item>
                            <Descriptions.Item label="样本数">{ds.items}</Descriptions.Item>
                            <Descriptions.Item label="格式">{ds.format}</Descriptions.Item>
                            <Descriptions.Item label="挂载路径">/mnt/data/{ds.name.toLowerCase()}</Descriptions.Item>
                        </Descriptions>
                        <div style={{ marginTop: 16 }}>
                            <Button block icon={<FolderOpenOutlined />}>在 Jupyter 中浏览</Button>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

const DatasetPage: React.FC = () => {
    return (
        <Routes>
            <Route index element={<DatasetList />} />
            <Route path=":id" element={<DatasetDetail />} />
        </Routes>
    );
};

export default DatasetPage;
