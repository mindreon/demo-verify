import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Tabs, Card, Tag, Space, Typography, Empty, Button, Popconfirm, message, Form } from 'antd';
import { DeleteOutlined, CheckCircleFilled, EyeOutlined, FolderOpenOutlined } from '@ant-design/icons';
import type { CommonConfig, ConfigCategory } from '../../data/commonConfigs';
import {
    categoryLabels,
    categoryColors,
    getCommonConfigs,
    deleteCommonConfig
} from '../../data/commonConfigs';
import JobConfigForm from './JobConfigForm';
import type { JobConfigValues } from './JobConfigForm';

const { Text } = Typography;

interface CommonConfigModalProps {
    open: boolean;
    onClose: () => void;
    onSelect: (config: Partial<JobConfigValues>) => void;
}

const CommonConfigModal: React.FC<CommonConfigModalProps> = ({ open, onClose, onSelect }) => {
    const [activeCategory, setActiveCategory] = useState<ConfigCategory>('training');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [configs, setConfigs] = useState<CommonConfig[]>(getCommonConfigs());
    const [previewForm] = Form.useForm<JobConfigValues>();

    const filteredConfigs = useMemo(() => {
        return configs.filter(c => c.category === activeCategory);
    }, [configs, activeCategory]);

    const selectedConfig = useMemo(() => {
        return configs.find(c => c.id === selectedId);
    }, [configs, selectedId]);

    // 当选中配置变化时，更新预览表单
    useEffect(() => {
        if (selectedConfig) {
            previewForm.setFieldsValue(selectedConfig.config as JobConfigValues);
        } else {
            previewForm.resetFields();
        }
    }, [selectedConfig, previewForm]);

    const handleSelect = () => {
        if (selectedConfig) {
            onSelect(selectedConfig.config);
            message.success(`已加载配置: ${selectedConfig.name}`);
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
            title={
                <span className="flex items-center gap-2">
                    <FolderOpenOutlined className="text-tech-blue" />
                    从常用配置加载
                </span>
            }
            open={open}
            onCancel={onClose}
            width={1400}
            footer={[
                <Button key="cancel" onClick={onClose}>取消</Button>,
                <Button key="ok" type="primary" disabled={!selectedId} onClick={handleSelect}>
                    加载选中配置
                </Button>
            ]}
            bodyStyle={{ padding: '16px 24px' }}
        >
            <Tabs
                activeKey={activeCategory}
                onChange={(key) => {
                    setActiveCategory(key as ConfigCategory);
                    setSelectedId(null);
                }}
                items={tabItems}
            />

            <div className="flex gap-6 h-[700px]">
                {/* 左侧配置列表 */}
                <div className="w-72 flex-shrink-0 overflow-y-auto pr-2">
                    {filteredConfigs.length === 0 ? (
                        <Empty description="暂无配置" className="mt-20" />
                    ) : (
                        <div className="space-y-3">
                            {filteredConfigs.map(config => (
                                <Card
                                    key={config.id}
                                    hoverable
                                    className={`cursor-pointer transition-all ${selectedId === config.id ? 'border-2 border-blue-500 bg-blue-50/30' : 'border border-gray-200'}`}
                                    onClick={() => setSelectedId(config.id)}
                                    bodyStyle={{ padding: 16 }}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2">
                                                {config.icon && <span className="text-xl">{config.icon}</span>}
                                                <span className="font-semibold text-gray-800 truncate">{config.name}</span>
                                                {selectedId === config.id && (
                                                    <CheckCircleFilled className="text-blue-500 ml-auto flex-shrink-0" />
                                                )}
                                            </div>
                                            <Text type="secondary" className="text-xs block mb-2 line-clamp-2">
                                                {config.description || '无描述'}
                                            </Text>
                                            <Space size={[4, 4]} wrap>
                                                {config.isBuiltIn && <Tag color="default" className="text-xs">内置</Tag>}
                                                {config.config.image && <Tag className="text-xs">{config.config.image}</Tag>}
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
                                                    className="flex-shrink-0"
                                                />
                                            </Popconfirm>
                                        )}
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* 右侧详情预览 - 使用 JobConfigForm 只读模式 */}
                <div className="flex-1 border-l border-gray-200 pl-6 overflow-y-auto">
                    {selectedConfig ? (
                        <div>
                            {/* 配置标题 */}
                            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-gray-100 sticky top-0 bg-white z-10">
                                {selectedConfig.icon && (
                                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center text-2xl">
                                        {selectedConfig.icon}
                                    </div>
                                )}
                                <div>
                                    <div className="text-lg font-semibold text-gray-800">{selectedConfig.name}</div>
                                    <div className="text-sm text-gray-500">{selectedConfig.description}</div>
                                </div>
                                <Tag color={categoryColors[selectedConfig.category]} className="ml-auto">
                                    {categoryLabels[selectedConfig.category]}
                                </Tag>
                            </div>

                            {/* 使用 JobConfigForm 只读模式，隐藏资源配置 */}
                            <JobConfigForm form={previewForm} readOnly hideResources />
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center">
                            <div className="text-center text-gray-400">
                                <EyeOutlined className="text-4xl mb-3" />
                                <div>请从左侧选择一个配置查看详情</div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default CommonConfigModal;
