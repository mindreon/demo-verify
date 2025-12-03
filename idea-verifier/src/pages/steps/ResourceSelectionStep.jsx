import React, { useState, useMemo } from 'react';
import { Form, Select, Divider, Tag, Card, Row, Col, Typography, Space, Empty, theme } from 'antd';
import { ContainerOutlined, DatabaseOutlined, DeploymentUnitOutlined, CheckCircleFilled, FilterOutlined } from '@ant-design/icons';
import { images, models, datasets } from '../../data/mock';

const { Title, Text } = Typography;
const { CheckableTag } = Tag;

const ResourceSelectionStep = ({ data, update }) => {
    const { token } = theme.useToken();
    const [selectedTags, setSelectedTags] = useState([]);

    // Extract all unique tags from both models and datasets
    const allTags = [...new Set([...models.flatMap(m => m.tags), ...datasets.flatMap(d => d.tags)])];

    const filteredModels = useMemo(() => {
        if (selectedTags.length === 0) return models;
        return models.filter(m => selectedTags.every(tag => m.tags.includes(tag)));
    }, [selectedTags]);

    const filteredDatasets = useMemo(() => {
        if (selectedTags.length === 0) return datasets;
        return datasets.filter(d => selectedTags.every(tag => d.tags.includes(tag)));
    }, [selectedTags]);

    const handleTagChange = (tag, checked) => {
        const nextSelectedTags = checked
            ? [...selectedTags, tag]
            : selectedTags.filter((t) => t !== tag);
        setSelectedTags(nextSelectedTags);
    };

    const SelectableCard = ({ item, isSelected, onSelect, icon }) => (
        <Card
            hoverable
            onClick={() => onSelect(item.id)}
            style={{
                cursor: 'pointer',
                border: isSelected ? `2px solid ${token.colorPrimary}` : '1px solid #f0f0f0',
                background: isSelected ? '#f9f9ff' : 'white',
                transition: 'all 0.3s',
                height: '100%',
                borderRadius: 12
            }}
            bodyStyle={{ padding: 16 }}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                <div style={{ marginRight: 16, fontSize: 24, color: isSelected ? token.colorPrimary : '#ccc', marginTop: 4 }}>
                    {icon}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <Text strong style={{ fontSize: 16 }}>{item.name}</Text>
                        {isSelected && <CheckCircleFilled style={{ color: token.colorPrimary, fontSize: 18 }} />}
                    </div>
                    <Space size={[0, 8]} wrap>
                        {item.tags.map(tag => (
                            <Tag key={tag} color={isSelected ? 'blue' : 'default'} style={{ borderRadius: 4 }}>{tag}</Tag>
                        ))}
                    </Space>
                </div>
            </div>
        </Card>
    );

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'left' }}>

            <div style={{ marginBottom: 40 }}>
                <Title level={4} style={{ marginBottom: 16 }}><ContainerOutlined /> 选择运行环境 (镜像)</Title>
                <Select
                    size="large"
                    placeholder="请选择一个 Docker 镜像"
                    value={data.image}
                    onChange={(value) => update('image', value)}
                    style={{ width: '100%', maxWidth: 500 }}
                    options={images.map(img => ({ label: img.name, value: img.id }))}
                />
            </div>

            <Divider style={{ margin: '32px 0' }} />

            <div style={{ marginBottom: 40 }}>
                <Title level={4} style={{ marginBottom: 16 }}><DeploymentUnitOutlined /> 选择模型</Title>
                <div style={{ marginBottom: 20, background: '#fafafa', padding: 16, borderRadius: 8 }}>
                    <Space align="center">
                        <FilterOutlined style={{ color: '#999' }} />
                        <Text type="secondary" style={{ marginRight: 8 }}>标签筛选:</Text>
                        {allTags.map((tag) => (
                            <CheckableTag
                                key={tag}
                                checked={selectedTags.includes(tag)}
                                onChange={(checked) => handleTagChange(tag, checked)}
                                style={{ border: '1px solid #d9d9d9', padding: '2px 12px', background: selectedTags.includes(tag) ? token.colorPrimary : 'white', color: selectedTags.includes(tag) ? 'white' : 'rgba(0,0,0,0.85)' }}
                            >
                                {tag}
                            </CheckableTag>
                        ))}
                    </Space>
                </div>

                {filteredModels.length > 0 ? (
                    <Row gutter={[16, 16]}>
                        {filteredModels.map(m => (
                            <Col xs={24} sm={12} md={8} key={m.id}>
                                <SelectableCard
                                    item={m}
                                    isSelected={data.model === m.id}
                                    onSelect={(id) => update('model', id)}
                                    icon={<DeploymentUnitOutlined />}
                                />
                            </Col>
                        ))}
                    </Row>
                ) : <Empty description="未找到匹配的模型" />}
            </div>

            <Divider style={{ margin: '32px 0' }} />

            <div style={{ marginBottom: 40 }}>
                <Title level={4} style={{ marginBottom: 16 }}><DatabaseOutlined /> 选择数据集</Title>
                <div style={{ marginBottom: 20, background: '#fafafa', padding: 16, borderRadius: 8 }}>
                    <Space align="center">
                        <FilterOutlined style={{ color: '#999' }} />
                        <Text type="secondary" style={{ marginRight: 8 }}>标签筛选:</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>(与模型共享标签)</Text>
                    </Space>
                </div>

                {filteredDatasets.length > 0 ? (
                    <Row gutter={[16, 16]}>
                        {filteredDatasets.map(d => (
                            <Col xs={24} sm={12} md={8} key={d.id}>
                                <SelectableCard
                                    item={d}
                                    isSelected={data.dataset === d.id}
                                    onSelect={(id) => update('dataset', id)}
                                    icon={<DatabaseOutlined />}
                                />
                            </Col>
                        ))}
                    </Row>
                ) : <Empty description="未找到匹配的数据集" />}
            </div>
        </div>
    );
};

export default ResourceSelectionStep;
