import React, { useState } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import type { JobConfigValues } from './JobConfigForm';
import type { ConfigCategory } from '../../data/commonConfigs';
import { categoryLabels, saveCommonConfig } from '../../data/commonConfigs';

interface SaveConfigModalProps {
    open: boolean;
    onClose: () => void;
    config: JobConfigValues;
}

const SaveConfigModal: React.FC<SaveConfigModalProps> = ({ open, onClose, config }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            saveCommonConfig({
                name: values.name,
                category: values.category,
                description: values.description,
                config: config,
            });

            message.success('配置已保存');
            form.resetFields();
            onClose();
        } catch {
            // Validation failed
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title="保存为常用配置"
            open={open}
            onCancel={onClose}
            onOk={handleSave}
            okText="保存"
            cancelText="取消"
            confirmLoading={loading}
        >
            <Form form={form} layout="vertical" className="mt-4">
                <Form.Item
                    name="name"
                    label="配置名称"
                    rules={[{ required: true, message: '请输入配置名称' }]}
                >
                    <Input placeholder="例如：LLM 微调训练配置" />
                </Form.Item>

                <Form.Item
                    name="category"
                    label="配置类型"
                    rules={[{ required: true, message: '请选择配置类型' }]}
                >
                    <Select
                        placeholder="选择类型"
                        options={(Object.keys(categoryLabels) as ConfigCategory[]).map(cat => ({
                            label: categoryLabels[cat],
                            value: cat,
                        }))}
                    />
                </Form.Item>

                <Form.Item
                    name="description"
                    label="描述说明"
                >
                    <Input.TextArea
                        placeholder="可选：简单描述此配置的用途"
                        rows={3}
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default SaveConfigModal;
