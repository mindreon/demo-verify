import React, { useState } from 'react';
import { Card, Row, Col, Typography, theme, Tabs, Tag, Space } from 'antd';
import { RocketOutlined, ExperimentOutlined, CloudServerOutlined, CheckCircleFilled, AppstoreOutlined, FileTextOutlined } from '@ant-design/icons';
import { serviceTemplates } from '../../data/templates';

const { Title, Text } = Typography;

const ServiceTypeStep = ({ data, update, updateFromTemplate }) => {
    const { token } = theme.useToken();
    const [activeTab, setActiveTab] = useState('type');

    const handleTemplateSelect = (template) => {
        updateFromTemplate(template);
    };

    const types = [
        {
            value: 'training',
            title: '训练服务',
            description: '使用海量数据集训练新模型，支持分布式计算。',
            icon: <RocketOutlined style={{ fontSize: 48, color: token.colorPrimary }} />,
        },
        {
            value: 'evaluation',
            title: '评估服务',
            description: '使用标准基准和数据集评估现有模型的性能。',
            icon: <ExperimentOutlined style={{ fontSize: 48, color: '#52c41a' }} />,
        },
        {
            value: 'inference',
            title: '推理服务',
            description: '部署模型以进行实时或批量推理，适用于生产环境。',
            icon: <CloudServerOutlined style={{ fontSize: 48, color: '#1890ff' }} />,
        },
    ];

    const tabItems = [
        {
            key: 'type',
            label: (
                <span>
                    <AppstoreOutlined />
                    服务类型
                </span>
            ),
            children: (
                <div style={{ padding: '20px 0' }}>
                    <Row gutter={[24, 24]} justify="center">
                        {types.map((type) => {
                            const isSelected = data.serviceType === type.value && !data.templateId;
                            return (
                                <Col xs={24} sm={12} md={8} key={type.value}>
                                    <Card
                                        hoverable
                                        onClick={() => {
                                            update('serviceType', type.value);
                                            update('templateId', null);
                                        }}
                                        style={{
                                            height: '100%',
                                            textAlign: 'center',
                                            border: isSelected ? `2px solid ${token.colorPrimary}` : '1px solid #f0f0f0',
                                            background: isSelected ? '#f9f9ff' : 'white',
                                            transition: 'all 0.3s',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            borderRadius: 12
                                        }}
                                    >
                                        {isSelected && (
                                            <div style={{
                                                position: 'absolute',
                                                top: 0,
                                                right: 0,
                                                background: token.colorPrimary,
                                                color: 'white',
                                                padding: '4px 8px',
                                                borderBottomLeftRadius: 8,
                                            }}>
                                                <CheckCircleFilled />
                                            </div>
                                        )}
                                        <div style={{ marginBottom: 24, marginTop: 16 }}>{type.icon}</div>
                                        <Title level={4} style={{ marginBottom: 12 }}>{type.title}</Title>
                                        <Text type="secondary" style={{ display: 'block', minHeight: 44 }}>{type.description}</Text>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>
                </div>
            )
        },
        {
            key: 'template',
            label: (
                <span>
                    <FileTextOutlined />
                    从模板创建
                </span>
            ),
            children: (
                <div style={{ padding: '20px 0' }}>
                    <Row gutter={[24, 24]}>
                        {serviceTemplates.map((template) => {
                            const isSelected = data.templateId === template.id;
                            return (
                                <Col xs={24} sm={12} md={8} key={template.id}>
                                    <Card
                                        hoverable
                                        onClick={() => handleTemplateSelect(template)}
                                        style={{
                                            height: '100%',
                                            border: isSelected ? `2px solid ${token.colorPrimary}` : '1px solid #f0f0f0',
                                            background: isSelected ? '#f9f9ff' : 'white',
                                            transition: 'all 0.3s',
                                            position: 'relative',
                                            borderRadius: 12
                                        }}
                                        bodyStyle={{ padding: 20 }}
                                    >
                                        {isSelected && (
                                            <div style={{
                                                position: 'absolute',
                                                top: 0,
                                                right: 0,
                                                background: token.colorPrimary,
                                                color: 'white',
                                                padding: '4px 8px',
                                                borderBottomLeftRadius: 8,
                                            }}>
                                                <CheckCircleFilled />
                                            </div>
                                        )}
                                        <div style={{ marginBottom: 16, fontSize: 48, textAlign: 'center' }}>
                                            {template.icon}
                                        </div>
                                        <Title level={4} style={{ marginBottom: 8, textAlign: 'center' }}>
                                            {template.name}
                                        </Title>
                                        <Text type="secondary" style={{ display: 'block', marginBottom: 16, minHeight: 44, textAlign: 'center' }}>
                                            {template.description}
                                        </Text>
                                        <Space size={[0, 8]} wrap style={{ justifyContent: 'center', display: 'flex' }}>
                                            {template.tags.map(tag => (
                                                <Tag key={tag} color={isSelected ? 'blue' : 'default'}>
                                                    {tag}
                                                </Tag>
                                            ))}
                                        </Space>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>
                </div>
            )
        }
    ];

    return (
        <div>
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={tabItems}
                size="large"
                style={{ marginBottom: 0 }}
            />
        </div>
    );
};

export default ServiceTypeStep;
