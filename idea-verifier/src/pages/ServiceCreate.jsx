import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Steps, Button, message, Card, Typography } from 'antd';
import { SolutionOutlined, DatabaseOutlined, SettingOutlined, CheckCircleOutlined } from '@ant-design/icons';
import ServiceTypeStep from './steps/ServiceTypeStep';
import ResourceSelectionStep from './steps/ResourceSelectionStep';
import ParametersStep from './steps/ParametersStep';
import ReviewStep from './steps/ReviewStep';

const { Title, Text } = Typography;

const steps = [
    {
        title: '服务类型',
        icon: <SolutionOutlined />,
        content: 'ServiceTypeStep',
    },
    {
        title: '资源配置',
        icon: <DatabaseOutlined />,
        content: 'ResourceSelectionStep',
    },
    {
        title: '参数设置',
        icon: <SettingOutlined />,
        content: 'ParametersStep',
    },
    {
        title: '确认提交',
        icon: <CheckCircleOutlined />,
        content: 'ReviewStep',
    },
];

const ServiceCreate = () => {
    const navigate = useNavigate();
    const [current, setCurrent] = useState(0);
    const [formData, setFormData] = useState({
        templateId: null,
        serviceType: 'training',
        image: null,
        model: null,
        dataset: null,
        parameters: {},
    });

    const next = () => {
        setCurrent(current + 1);
    };

    const prev = () => {
        setCurrent(current - 1);
    };

    const updateFormData = (key, value) => {
        setFormData({ ...formData, [key]: value });
    };

    // 从模板批量更新表单数据
    const updateFromTemplate = (templateData) => {
        setFormData({
            templateId: templateData.id,
            serviceType: templateData.serviceType,
            image: templateData.image,
            model: templateData.model,
            dataset: templateData.dataset,
            parameters: templateData.parameters || {},
        });
    };

    const renderContent = () => {
        switch (current) {
            case 0:
                return <ServiceTypeStep data={formData} update={updateFormData} updateFromTemplate={updateFromTemplate} />;
            case 1:
                return <ResourceSelectionStep data={formData} update={updateFormData} />;
            case 2:
                return <ParametersStep data={formData} update={updateFormData} />;
            case 3:
                return <ReviewStep data={formData} />;
            default:
                return null;
        }
    };

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ marginBottom: 32 }}>
                <Title level={3}>创建新服务</Title>
                <Text type="secondary">只需简单几步，即可配置并启动您的 AI 服务任务。</Text>
            </div>

            <Card bordered={false} style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)', borderRadius: 12 }}>
                <Steps current={current} items={steps} style={{ marginBottom: 40, padding: '20px 40px 0' }} />

                <div style={{ minHeight: 400, padding: '20px' }}>
                    {renderContent()}
                </div>

                <div style={{ marginTop: 40, display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #f0f0f0', paddingTop: 20 }}>
                    {current > 0 && (
                        <Button style={{ margin: '0 8px' }} size="large" onClick={() => prev()}>
                            上一步
                        </Button>
                    )}
                    {current < steps.length - 1 && (
                        <Button type="primary" size="large" onClick={() => next()}>
                            下一步
                        </Button>
                    )}
                    {current === steps.length - 1 && (
                        <Button type="primary" size="large" onClick={() => {
                            const newService = {
                                id: Date.now().toString(),
                                name: `Service-${Date.now().toString().slice(-4)}`, // Generate a mock name
                                ...formData,
                                status: 'running',
                                createdAt: new Date().toISOString(),
                            };

                            try {
                                const existingServices = JSON.parse(localStorage.getItem('services') || '[]');
                                localStorage.setItem('services', JSON.stringify([...existingServices, newService]));
                                message.success('服务创建成功！');
                                setTimeout(() => {
                                    navigate('/');
                                }, 1000);
                            } catch (e) {
                                message.error('保存失败');
                                console.error(e);
                            }
                        }}>
                            提交任务
                        </Button>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default ServiceCreate;
