import React from 'react';
import { Card, Space, Typography, Tag, Progress } from 'antd';
import { AppstoreOutlined, CheckCircleFilled } from '@ant-design/icons';
import type { ResourcePool, ResourceQuota } from '../../types/resource';

const { Text } = Typography;

interface ResourcePoolCardProps {
    pool: ResourcePool;
    selected?: boolean;
    onClick?: () => void;
    hoverable?: boolean;
}

const ResourceQuotaItem: React.FC<{ quota: ResourceQuota }> = ({ quota }) => {
    const percent = Math.round((quota.used / quota.total) * 100);
    // K8s accelerator naming convention check (contains .com/ or Is Ascend)
    const isAccelerator = quota.type.includes('.com/') || quota.type.includes('Ascend') || quota.type === 'nvidia.com/gpu';

    // Custom color for accelerators
    const strokeColor = isAccelerator ?
        { '0%': '#52c41a', '100%': '#95de64' } : // Green gradient for accelerators
        undefined; // Use default for CPU/Mem

    return (
        <div style={{ marginBottom: 16 }}>
            <div className="flex justify-between mb-1">
                <Text strong>{quota.type} {quota.model && <Tag color="purple" className="ml-2">{quota.model}</Tag>}</Text>
                <Text type="secondary">
                    {quota.used} / {quota.total} {quota.unit}
                </Text>
            </div>
            <Progress
                percent={percent}
                strokeColor={strokeColor}
                status={percent > 90 ? 'exception' : 'active'}
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>已用: {quota.used} {quota.unit}</span>
                <span>剩余: {quota.total - quota.used} {quota.unit}</span>
            </div>
        </div>
    );
};

const ResourcePoolCard: React.FC<ResourcePoolCardProps> = ({ pool, selected, onClick, hoverable = true }) => {
    return (
        <Card
            title={<Space><AppstoreOutlined /> {pool.name}</Space>}
            extra={selected ? <CheckCircleFilled className="text-tech-blue text-xl" /> : null}
            className={`transition-all duration-300 rounded-xl border-gray-100 ${hoverable ? 'hover:shadow-lg cursor-pointer' : ''} ${selected ? 'border-tech-blue ring-2 ring-blue-50 shadow-md' : 'shadow-md'}`}
            style={{ height: '100%' }}
            onClick={onClick}
        >
            <div className="mb-4 text-gray-500">{pool.description}</div>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
                {pool.quotas.map((quota, idx) => (
                    <ResourceQuotaItem key={idx} quota={quota} />
                ))}
            </Space>
        </Card>
    );
};

export default ResourcePoolCard;
