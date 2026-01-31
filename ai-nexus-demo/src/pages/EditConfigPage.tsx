import React, { useState, useEffect } from 'react';
import { Form, Breadcrumb, message, Tag, Input, Select, Alert } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { Link, useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import JobConfigForm from '../components/features/JobConfigForm';
import type { JobConfigValues } from '../components/features/JobConfigForm';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import {
    getCommonConfigs,
    updateCommonConfig,
    saveCommonConfig,
    categoryLabels,
    categoryColors,
} from '../data/commonConfigs';
import type { CommonConfig, ConfigCategory } from '../data/commonConfigs';

const EditConfigPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const [form] = Form.useForm<JobConfigValues>();
    const [metaForm] = Form.useForm();
    const [config, setConfig] = useState<CommonConfig | null>(null);

    // Determine mode
    const isCreateMode = !id;
    // For create mode, defaulting to editable. For edit mode, check url param.
    const modeFromUrl = searchParams.get('mode');
    const [isReadOnly, setIsReadOnly] = useState(isCreateMode ? false : modeFromUrl !== 'edit');

    useEffect(() => {
        if (isCreateMode) {
            // Initialize for creation
            const initialConfig = location.state?.initialConfig;
            const defaultConfig: CommonConfig = {
                id: 'new',
                name: initialConfig?.name || '',
                category: initialConfig?.category || 'training',
                description: initialConfig?.description || '',
                icon: initialConfig?.icon || '📝',
                createdAt: new Date().toISOString(),
                isBuiltIn: false,
                config: initialConfig?.config || {},
            };

            setConfig(defaultConfig);
            form.setFieldsValue(defaultConfig.config);
            metaForm.setFieldsValue({
                name: defaultConfig.name,
                category: defaultConfig.category,
                description: defaultConfig.description,
                icon: defaultConfig.icon,
            });
            return;
        }

        const configs = getCommonConfigs();
        const found = configs.find(c => c.id === id);
        if (found) {
            setConfig(found);
            form.setFieldsValue(found.config);
            metaForm.setFieldsValue({
                name: found.name,
                category: found.category,
                description: found.description,
                icon: found.icon,
            });
        } else {
            message.error('配置不存在');
            navigate('/configs');
        }
    }, [id, isCreateMode, form, metaForm, navigate, location.state]);

    const handleSave = () => {
        Promise.all([
            form.validateFields(),
            metaForm.validateFields(),
        ]).then(([configValues, metaValues]) => {
            if (isCreateMode) {
                saveCommonConfig({
                    name: metaValues.name,
                    category: metaValues.category,
                    description: metaValues.description,
                    icon: metaValues.icon,
                    config: configValues,
                });
                message.success('配置已创建');
                navigate('/configs');
            } else if (config) {
                updateCommonConfig(config.id, {
                    name: metaValues.name,
                    category: metaValues.category,
                    description: metaValues.description,
                    icon: metaValues.icon,
                    config: configValues,
                });
                message.success('配置已保存');
                navigate('/configs');
            }
        }).catch(info => {
            console.log('Validate Failed:', info);
        });
    };

    if (!config) {
        return null;
    }

    const title = isCreateMode ? '新建常用配置' : (isReadOnly ? '配置详情' : '编辑配置');

    return (
        <PageContainer>
            <Breadcrumb items={[
                { title: <Link to="/configs">常用配置</Link> },
                { title: title }
            ]} className="mb-6" />

            <div className="max-w-7xl mx-auto">
                <div className="mb-8 flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        {config.icon && <span className="text-3xl">{config.icon}</span>}
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
                            <p className="text-gray-500 mt-2">
                                {isCreateMode
                                    ? '创建新的常用配置模板'
                                    : (isReadOnly ? '查看配置的基本信息和参数设置' : '修改配置的基本信息和参数设置')}
                            </p>
                        </div>
                    </div>
                    <Tag color={categoryColors[config.category]} className="text-sm px-3 py-1">
                        {categoryLabels[config.category]}
                    </Tag>
                </div>

                {isReadOnly && !isCreateMode && (
                    <Alert
                        message="当前为只读模式"
                        description={'点击右下角的"编辑配置"按钮可进入编辑模式'}
                        type="info"
                        showIcon
                        className="mb-6"
                    />
                )}

                <div className="mb-24">
                    {/* 基本信息 */}
                    <CardPro title="基本信息" className="mb-6 shadow-sm">
                        <Form form={metaForm} layout="vertical" disabled={isReadOnly}>
                            <div className="grid grid-cols-2 gap-6">
                                <Form.Item
                                    name="name"
                                    label="配置名称"
                                    rules={[{ required: true, message: '请输入配置名称' }]}
                                >
                                    <Input placeholder="配置名称" />
                                </Form.Item>
                                <Form.Item
                                    name="category"
                                    label="配置类型"
                                    rules={[{ required: true, message: '请选择配置类型' }]}
                                >
                                    <Select
                                        placeholder="选择类型"
                                        options={Object.entries(categoryLabels).map(([key, label]) => ({
                                            value: key as ConfigCategory,
                                            label,
                                        }))}
                                    />
                                </Form.Item>
                            </div>
                            <div className="grid grid-cols-4 gap-6">
                                <Form.Item name="icon" label="图标 (Emoji)">
                                    <Input placeholder="🚀" maxLength={2} />
                                </Form.Item>
                                <Form.Item name="description" label="描述" className="col-span-3">
                                    <Input placeholder="配置描述" />
                                </Form.Item>
                            </div>
                        </Form>
                    </CardPro>

                    {/* 配置参数 */}
                    <JobConfigForm form={form} readOnly={isReadOnly} />
                </div>

                {/* Footer Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 py-4 px-8 bg-white/80 backdrop-blur-md border-t border-gray-200 flex justify-end gap-4 z-50 shadow-[0_-4px_6px_rgba(0,0,0,0.02)]">
                    <ButtonPro size="large" onClick={() => navigate('/configs')}>
                        {isReadOnly ? '返回' : '取消'}
                    </ButtonPro>

                    {isCreateMode ? (
                        <ButtonPro size="large" type="primary" gradient onClick={handleSave}>
                            创建配置
                        </ButtonPro>
                    ) : (
                        isReadOnly ? (
                            !config?.isBuiltIn && (
                                <ButtonPro size="large" type="primary" gradient icon={<EditOutlined />} onClick={() => setIsReadOnly(false)}>
                                    编辑配置
                                </ButtonPro>
                            )
                        ) : (
                            <ButtonPro size="large" type="primary" gradient onClick={handleSave}>
                                保存配置
                            </ButtonPro>
                        )
                    )}
                </div>
            </div>
        </PageContainer>
    );
};

export default EditConfigPage;
