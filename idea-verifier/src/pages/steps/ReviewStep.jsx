import React from 'react';
import { Descriptions, Tag, Card, Typography, Alert } from 'antd';
import { images, models, datasets } from '../../data/mock';

const { Title } = Typography;

const ReviewStep = ({ data }) => {
    const selectedImage = images.find(i => i.id === data.image);
    const selectedModel = models.find(m => m.id === data.model);
    const selectedDataset = datasets.find(d => d.id === data.dataset);

    const serviceTypeMap = {
        'training': '训练服务',
        'evaluation': '评估服务',
        'inference': '推理服务'
    };

    return (
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'left' }}>
            <Alert
                message="请确认以下配置"
                description="提交后任务将立即开始初始化，请仔细核对资源和参数。"
                type="info"
                showIcon
                style={{ marginBottom: 24 }}
            />

            <Card title="服务配置概览" bordered={false} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <Descriptions bordered column={1} labelStyle={{ width: 150 }}>
                    <Descriptions.Item label="服务类型">
                        <Tag color="blue" style={{ fontSize: 14, padding: '4px 10px' }}>{serviceTypeMap[data.serviceType] || data.serviceType}</Tag>
                    </Descriptions.Item>

                    <Descriptions.Item label="运行镜像">
                        {selectedImage ? selectedImage.name : <span style={{ color: 'red' }}>未选择</span>}
                    </Descriptions.Item>

                    <Descriptions.Item label="模型">
                        {selectedModel ? (
                            <span>
                                <span style={{ fontWeight: 500, marginRight: 8 }}>{selectedModel.name}</span>
                                {selectedModel.tags.map(t => <Tag key={t}>{t}</Tag>)}
                            </span>
                        ) : <span style={{ color: 'red' }}>未选择</span>}
                    </Descriptions.Item>

                    <Descriptions.Item label="数据集">
                        {selectedDataset ? (
                            <span>
                                <span style={{ fontWeight: 500, marginRight: 8 }}>{selectedDataset.name}</span>
                                {selectedDataset.tags.map(t => <Tag key={t}>{t}</Tag>)}
                            </span>
                        ) : <span style={{ color: 'red' }}>未选择</span>}
                    </Descriptions.Item>

                    <Descriptions.Item label="任务参数">
                        <pre style={{ margin: 0, background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                            {JSON.stringify(data.parameters, null, 2)}
                        </pre>
                    </Descriptions.Item>
                </Descriptions>
            </Card>
        </div>
    );
};

export default ReviewStep;
