import React, { useState, useMemo } from 'react';
import { Modal, Tabs, Card, Tag, Space, Typography, Empty, Button, Popconfirm, message } from 'antd';
import { DeleteOutlined, CheckCircleFilled } from '@ant-design/icons';
import type { JobConfigValues } from './JobConfigForm';
import type { CommonConfig, ConfigCategory } from '../../data/commonConfigs';
import {
    categoryLabels,
    categoryColors,
    getCommonConfigs,
    deleteCommonConfig
} from '../../data/commonConfigs';

const { Text, Title } = Typography;

interface CommonConfigModalProps {
    open: boolean;
    onClose: () => void;
    onSelect: (config: Partial<JobConfigValues>) => void;
}

const CommonConfigModal: React.FC<CommonConfigModalProps> = ({ open, onClose, onSelect }) => {
    const [activeCategory, setActiveCategory] = useState<ConfigCategory>('training');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [configs, setConfigs] = useState<CommonConfig[]>(getCommonConfigs());

    const filteredConfigs = useMemo(() => {
        return configs.filter(c => c.category === activeCategory);
    }, [configs, activeCategory]);

    const handleSelect = () => {
        const selected = configs.find(c => c.id === selectedId);
        if (selected) {
            onSelect(selected.config);
            message.success(`已加载配置: ${selected.name}`);
            onClose();
        }
    };

    const handleDelete = (id: string) => {
        deleteCommonConfig(id);
        setConfigs(getCommonConfigs());
        if (selectedId === id) setSelectedId(null);
        message.success('配置已删除');
    };

    const tabItems = (Object.keys(categoryLabels) as ConfigCategory[]).map(cat => ({
        key: cat,
        label: (
            <span>
                <Tag color={categoryColors[cat]} className="mr-1">{categoryLabels[cat]}</Tag>
            </span>
        ),
    }));

    return (
        <Modal
            title="从常用配置加载"
            open={open}
            onCancel={onClose}
            width={800}
            footer={[
                <Button key="cancel" onClick={onClose}>取消</Button>,
                <Button key="ok" type="primary" disabled={!selectedId} onClick={handleSelect}>
                    加载选中配置
                </Button>
            ]}
        >
            <Tabs
                activeKey={activeCategory}
                onChange={(key) => {
                    setActiveCategory(key as ConfigCategory);
                    setSelectedId(null);
                }}
                items={tabItems}
            />

            <div className="mt-4 max-h-[400px] overflow-y-auto">
                {filteredConfigs.length === 0 ? (
                    <Empty description="暂无配置" />
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        {filteredConfigs.map(config => (
                            <Card
                                key={config.id}
                                hoverable
                                className={`cursor-pointer transition-all ${selectedId === config.id ? 'border-2 border-blue-500 bg-blue-50/30' : 'border border-gray-200'}`}
                                onClick={() => setSelectedId(config.id)}
                                bodyStyle={{ padding: 16 }}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            {config.icon && <span className="text-xl">{config.icon}</span>}
                                            <Title level={5} className="!mb-0">{config.name}</Title>
                                            {selectedId === config.id && (
                                                <CheckCircleFilled className="text-blue-500" />
                                            )}
                                        </div>
                                        <Text type="secondary" className="text-xs block mb-2">
                                            {config.description || '无描述'}
                                        </Text>
                                        <Space size={[4, 4]} wrap>
                                            {config.isBuiltIn && <Tag color="default">内置</Tag>}
                                            {config.config.image && <Tag>{config.config.image}</Tag>}
                                            {config.config.resourcePool && <Tag color="blue">{config.config.resourcePool}</Tag>}
                                        </Space>
                                    </div>
                                    {!config.isBuiltIn && (
                                        <Popconfirm
                                            title="确定删除此配置？"
                                            onConfirm={(e) => {
                                                e?.stopPropagation();
                                                handleDelete(config.id);
                                            }}
                                            onCancel={(e) => e?.stopPropagation()}
                                        >
                                            <Button
                                                type="text"
                                                danger
                                                size="small"
                                                icon={<DeleteOutlined />}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </Popconfirm>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default CommonConfigModal;
