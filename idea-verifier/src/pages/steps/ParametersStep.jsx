import React from 'react';
import { Form, Input, InputNumber, Card, Typography } from 'antd';

const { Title } = Typography;

const ParametersStep = ({ data, update }) => {
    const onValuesChange = (changedValues) => {
        update('parameters', { ...data.parameters, ...changedValues });
    };

    return (
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <Card bordered={false} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <Form
                    layout="vertical"
                    style={{ textAlign: 'left' }}
                    initialValues={data.parameters}
                    onValuesChange={onValuesChange}
                    size="large"
                >
                    <Form.Item label="任务名称" name="jobName" rules={[{ required: true, message: '请输入任务名称' }]}>
                        <Input placeholder="例如：ResNet-50 图像分类训练 V1" />
                    </Form.Item>

                    <div style={{ display: 'flex', gap: 24 }}>
                        <Form.Item label="批次大小 (Batch Size)" name="batchSize" style={{ flex: 1 }}>
                            <InputNumber min={1} max={1024} defaultValue={32} style={{ width: '100%' }} />
                        </Form.Item>
                        <Form.Item label="学习率 (Learning Rate)" name="learningRate" style={{ flex: 1 }}>
                            <InputNumber min={0.0001} max={1} step={0.0001} defaultValue={0.001} style={{ width: '100%' }} />
                        </Form.Item>
                    </div>

                    <Form.Item label="任务描述" name="description">
                        <Input.TextArea rows={4} placeholder="请输入关于此任务的详细描述..." />
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default ParametersStep;
