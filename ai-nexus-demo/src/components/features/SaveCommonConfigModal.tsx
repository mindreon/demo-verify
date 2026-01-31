import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import { saveCommonConfig, categoryLabels } from '../../data/commonConfigs';
import type { ConfigCategory } from '../../data/commonConfigs';
import type { JobConfigValues } from './JobConfigForm';

const { TextArea } = Input;

interface SaveCommonConfigModalProps {
    open: boolean;
    onClose: () => void;
    config: Partial<JobConfigValues>;
    defaultCategory?: ConfigCategory;
}

const SaveCommonConfigModal: React.FC<SaveCommonConfigModalProps> = ({
    open,
    onClose,
    config,
    defaultCategory = 'training'
}) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (open) {
            form.setFieldsValue({
                category: defaultCategory,
                icon: '📝'
            });
        }
    }, [open, defaultCategory, form]);

    const handleOk = () => {
        form.validateFields().then(values => {
            saveCommonConfig({
                name: values.name,
                category: values.category,
                description: values.description,
                icon: values.icon,
                config: config,
            });
            message.success('常用配置保存成功');
            form.resetFields();
            onClose();
        });
    };

    return (
        <Modal
            title="保存为常用配置"
            open={open}
            onOk={handleOk}
            onCancel={onClose}
            okText="保存"
            cancelText="取消"
        >
            <Form form={form} layout="vertical" className="mt-4">
                <Form.Item
                    name="name"
                    label="配置名称"
                    rules={[{ required: true, message: '请输入配置名称' }]}
                >
                    <Input placeholder="例如：标准训练配置" />
                </Form.Item>

                <Form.Item
                    name="category"
                    label="配置类型"
                    rules={[{ required: true, message: '请选择配置类型' }]}
                >
                    <Select
                        options={Object.entries(categoryLabels).map(([key, label]) => ({
                            value: key,
                            label,
                        }))}
                    />
                </Form.Item>

                <Form.Item name="icon" label="图标 (Emoji)">
                    <Input placeholder="例如：📝" maxLength={2} style={{ width: 80 }} />
                </Form.Item>

                <Form.Item name="description" label="描述">
                    <TextArea rows={3} placeholder="配置描述信息" />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default SaveCommonConfigModal;
