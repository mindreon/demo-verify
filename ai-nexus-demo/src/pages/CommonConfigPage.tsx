import React, { useState, useMemo } from 'react';
import { Space, Tag, Modal, Form, Input, Select, Popconfirm, message } from 'antd';
import { PlusOutlined, ReloadOutlined, DeleteOutlined, EyeOutlined, SettingOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';
import {
    getCommonConfigs,
    deleteCommonConfig,
    saveCommonConfig,
    categoryLabels,
    categoryColors,
} from '../data/commonConfigs';
import type { CommonConfig, ConfigCategory } from '../data/commonConfigs';

const { TextArea } = Input;

const CommonConfigPage: React.FC = () => {
    const navigate = useNavigate();
    const [configs, setConfigs] = useState<CommonConfig[]>(getCommonConfigs());
    const [filterCategory, setFilterCategory] = useState<ConfigCategory | 'all'>('all');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedConfig, setSelectedConfig] = useState<CommonConfig | null>(null);
    const [form] = Form.useForm();

    const filteredConfigs = useMemo(() => {
        if (filterCategory === 'all') return configs;
        return configs.filter(c => c.category === filterCategory);
    }, [configs, filterCategory]);

    const handleDelete = (id: string) => {
        deleteCommonConfig(id);
        setConfigs(getCommonConfigs());
        message.success('配置已删除');
    };

    const handleCreate = () => {
        form.validateFields().then(values => {
            const newConfig = saveCommonConfig({
                name: values.name,
                category: values.category,
                description: values.description,
                icon: values.icon,
                config: {},
            });
            setConfigs(getCommonConfigs());
            setIsCreateModalOpen(false);
            form.resetFields();
            message.success('配置已创建');
            // 创建后跳转到编辑页面
            navigate(`/configs/${newConfig.id}/edit`);
        });
    };

    const handleViewDetail = (record: CommonConfig) => {
        setSelectedConfig(record);
        setIsDetailModalOpen(true);
    };

    const columns = [
        {
            title: '配置名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: CommonConfig) => (
                <div className="flex items-center gap-2">
                    {record.icon && <span className="text-lg">{record.icon}</span>}
                    <span className="font-medium text-gray-800">{text}</span>
                    {record.isBuiltIn && <Tag color="default" className="text-xs">内置</Tag>}
                </div>
            ),
        },
        {
            title: '类型',
            dataIndex: 'category',
            key: 'category',
            render: (cat: ConfigCategory) => (
                <Tag color={categoryColors[cat]}>{categoryLabels[cat]}</Tag>
            ),
        },
        {
            title: '描述',
            dataIndex: 'description',
            key: 'description',
            render: (text: string) => <span className="text-gray-500">{text || '-'}</span>,
        },
        {
            title: '配置项数',
            key: 'configCount',
            render: (_: unknown, record: CommonConfig) => {
                const count = Object.keys(record.config || {}).filter(k => record.config[k as keyof typeof record.config] !== undefined).length;
                return <span className={count > 0 ? 'text-green-600' : 'text-gray-400'}>{count} 项</span>;
            },
        },
        {
            title: '创建时间',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (text: string) => <span className="text-gray-400 text-xs">{new Date(text).toLocaleString()}</span>,
        },
        {
            title: '操作',
            key: 'action',
            render: (_: unknown, record: CommonConfig) => (
                <Space size="middle">
                    <ButtonPro
                        type="link"
                        size="small"
                        icon={<EyeOutlined />}
                        className="p-0 text-tech-blue"
                        onClick={() => handleViewDetail(record)}
                    >
                        详情
                    </ButtonPro>
                    {!record.isBuiltIn && (
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<EditOutlined />}
                            className="p-0 text-orange-500"
                            onClick={() => navigate(`/configs/${record.id}/edit`)}
                        >
                            编辑
                        </ButtonPro>
                    )}
                    {!record.isBuiltIn && (
                        <Popconfirm
                            title="确定删除此配置？"
                            onConfirm={() => handleDelete(record.id)}
                        >
                            <ButtonPro type="link" size="small" danger icon={<DeleteOutlined />} className="p-0">
                                删除
                            </ButtonPro>
                        </Popconfirm>
                    )}
                </Space>
            ),
        },
    ];

    const categoryOptions = [
        { value: 'all', label: '全部类型' },
        ...Object.entries(categoryLabels).map(([key, label]) => ({
            value: key,
            label,
        })),
    ];

    return (
        <PageContainer maxWidth="max-w-full">
            <CardPro
                className="min-h-[600px] shadow-sm"
                title={
                    <div className="flex items-center gap-4">
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                            常用配置管理
                        </span>
                        <SettingOutlined className="text-tech-blue" />
                    </div>
                }
                extra={
                    <Space>
                        <Select
                            value={filterCategory}
                            onChange={setFilterCategory}
                            options={categoryOptions}
                            style={{ width: 140 }}
                            className="rounded-lg"
                        />
                        <ButtonPro icon={<ReloadOutlined />} onClick={() => setConfigs(getCommonConfigs())}>
                            刷新
                        </ButtonPro>
                        <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateModalOpen(true)} gradient>
                            新建配置
                        </ButtonPro>
                    </Space>
                }
            >
                <TablePro
                    dataSource={filteredConfigs}
                    columns={columns}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    storageKey="commonconfig"
                />
            </CardPro>

            {/* Create Modal - 基本信息 */}
            <Modal
                title="新建常用配置"
                open={isCreateModalOpen}
                onOk={handleCreate}
                onCancel={() => setIsCreateModalOpen(false)}
                okText="创建并编辑"
                cancelText="取消"
            >
                <Form form={form} layout="vertical" className="mt-4">
                    <Form.Item
                        name="name"
                        label="配置名称"
                        rules={[{ required: true, message: '请输入配置名称' }]}
                    >
                        <Input placeholder="例如：LLM 微调配置" />
                    </Form.Item>
                    <Form.Item
                        name="category"
                        label="配置类型"
                        rules={[{ required: true, message: '请选择配置类型' }]}
                    >
                        <Select
                            placeholder="选择配置类型"
                            options={Object.entries(categoryLabels).map(([key, label]) => ({
                                value: key,
                                label,
                            }))}
                        />
                    </Form.Item>
                    <Form.Item name="icon" label="图标 (Emoji)">
                        <Input placeholder="例如：🚀" maxLength={2} style={{ width: 80 }} />
                    </Form.Item>
                    <Form.Item name="description" label="描述">
                        <TextArea rows={3} placeholder="配置描述信息" />
                    </Form.Item>
                </Form>
            </Modal>

            {/* Detail Modal */}
            <Modal
                title={
                    <div className="flex items-center gap-2">
                        {selectedConfig?.icon && <span className="text-xl">{selectedConfig.icon}</span>}
                        <span>{selectedConfig?.name}</span>
                    </div>
                }
                open={isDetailModalOpen}
                onCancel={() => setIsDetailModalOpen(false)}
                footer={null}
                width={600}
            >
                {selectedConfig && (
                    <div className="mt-4">
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <span className="text-gray-500">类型：</span>
                                <Tag color={categoryColors[selectedConfig.category]}>
                                    {categoryLabels[selectedConfig.category]}
                                </Tag>
                            </div>
                            <div>
                                <span className="text-gray-500">来源：</span>
                                <Tag>{selectedConfig.isBuiltIn ? '内置' : '用户创建'}</Tag>
                            </div>
                        </div>
                        <div className="mb-4">
                            <span className="text-gray-500">描述：</span>
                            <p className="mt-1">{selectedConfig.description || '-'}</p>
                        </div>
                        <div>
                            <span className="text-gray-500">配置详情：</span>
                            <pre className="mt-2 p-4 bg-gray-50 rounded-lg text-xs overflow-auto max-h-64">
                                {JSON.stringify(selectedConfig.config, null, 2)}
                            </pre>
                        </div>
                    </div>
                )}
            </Modal>
        </PageContainer>
    );
};

export default CommonConfigPage;
