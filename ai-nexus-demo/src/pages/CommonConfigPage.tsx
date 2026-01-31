import React, { useState, useMemo } from 'react';
import { Space, Tag, Select, Popconfirm, message } from 'antd';
import { PlusOutlined, ReloadOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';
import {
    getCommonConfigs,
    deleteCommonConfig,
    categoryLabels,
    categoryColors,
} from '../data/commonConfigs';
import type { CommonConfig, ConfigCategory } from '../data/commonConfigs';

const CommonConfigPage: React.FC = () => {
    const navigate = useNavigate();
    const [configs, setConfigs] = useState<CommonConfig[]>(getCommonConfigs());
    const [filterCategory, setFilterCategory] = useState<ConfigCategory | 'all'>('all');


    const filteredConfigs = useMemo(() => {
        if (filterCategory === 'all') return configs;
        return configs.filter(c => c.category === filterCategory);
    }, [configs, filterCategory]);

    const handleDelete = (id: string) => {
        deleteCommonConfig(id);
        setConfigs(getCommonConfigs());
        message.success('配置已删除');
    };



    const columns = [
        {
            title: '配置名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: CommonConfig) => (
                <div
                    className="flex items-center gap-2 cursor-pointer group"
                    onClick={() => navigate(`/configs/${record.id}/edit`)}
                >
                    {record.icon && <span className="text-lg">{record.icon}</span>}
                    <span className="font-medium text-tech-blue group-hover:underline">{text}</span>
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
                    {record.isBuiltIn && <span className="text-gray-300">-</span>}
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
                        <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => navigate('/configs/new')} gradient>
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


        </PageContainer>
    );
};

export default CommonConfigPage;
