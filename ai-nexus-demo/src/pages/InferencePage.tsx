import React, { useState } from 'react';
import { Space, Badge, Dropdown, Popover, Tag, Table } from 'antd';
import { PlusOutlined, ReloadOutlined, RocketOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined, SettingOutlined, DownOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';
import { mockInferenceServices } from '../data/mockInference';
import type { InferenceService, InferenceVersion } from '../types/inferenceTypes';

// 版本Pod下拉内容组件
const VersionPodPopover: React.FC<{ version: InferenceVersion; onStartStop: (action: 'start' | 'stop') => void }> = ({ version, onStartStop }) => {
    const podColumns = [
        {
            title: 'Pod名称',
            dataIndex: 'name',
            key: 'name',
            render: (name: string) => <span className="font-mono text-xs">{name}</span>,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const colorMap: Record<string, string> = {
                    Running: 'success',
                    Pending: 'warning',
                    Error: 'error',
                    Terminating: 'default',
                };
                return <Badge status={colorMap[status] as any} text={status} />;
            },
        },
        {
            title: 'IP',
            dataIndex: 'ip',
            key: 'ip',
            render: (ip: string) => <span className="font-mono text-xs text-gray-500">{ip}</span>,
        },
    ];

    const isRunning = version.status === 'Running';

    return (
        <div className="w-[400px]">
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800">{version.name}</span>
                    <Tag color={version.type === 'main' ? 'blue' : version.type === 'canary' ? 'orange' : 'purple'}>
                        {version.type === 'main' ? '主版本' : version.type === 'canary' ? '灰度' : 'AB测试'}
                    </Tag>
                    <Badge status={isRunning ? 'success' : 'default'} text={version.status} />
                </div>
                <div className="text-xs text-gray-400">流量: {version.trafficWeight}%</div>
            </div>

            <Table
                dataSource={version.pods}
                columns={podColumns}
                rowKey="name"
                size="small"
                pagination={false}
                className="mb-3"
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <ButtonPro
                    size="small"
                    icon={<PlayCircleOutlined />}
                    disabled={isRunning}
                    onClick={() => onStartStop('start')}
                >
                    启动
                </ButtonPro>
                <ButtonPro
                    size="small"
                    icon={<PauseCircleOutlined />}
                    disabled={!isRunning}
                    onClick={() => onStartStop('stop')}
                >
                    停止
                </ButtonPro>
            </div>
        </div>
    );
};

// 版本标签组件
const VersionBadge: React.FC<{
    version: InferenceVersion;
    onStartStop: (action: 'start' | 'stop') => void;
}> = ({ version, onStartStop }) => {
    const typeColorMap: Record<string, string> = {
        main: 'bg-blue-50 text-blue-600 border-blue-200',
        canary: 'bg-orange-50 text-orange-600 border-orange-200',
        ab: 'bg-purple-50 text-purple-600 border-purple-200',
        custom: 'bg-gray-50 text-gray-600 border-gray-200',
    };

    const typeLabel: Record<string, string> = {
        main: '主版本',
        canary: '灰度',
        ab: 'AB测试',
        custom: version.name,
    };

    return (
        <Popover
            content={<VersionPodPopover version={version} onStartStop={onStartStop} />}
            trigger="click"
            placement="bottomLeft"
        >
            <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs cursor-pointer hover:shadow-sm transition-shadow ${typeColorMap[version.type]}`}
            >
                <span>{typeLabel[version.type]}</span>
                <span className="font-mono font-medium">({version.pods.length})</span>
                <DownOutlined className="text-[10px] opacity-50" />
            </span>
        </Popover>
    );
};

const InferencePage: React.FC = () => {
    const navigate = useNavigate();
    const [services] = useState<InferenceService[]>(mockInferenceServices);

    const handleVersionAction = (serviceId: string, versionId: string, action: 'start' | 'stop') => {
        console.log(`Service ${serviceId}, Version ${versionId}: ${action}`);
        // TODO: 实际API调用
    };

    const renderStatus = (status: string, record: InferenceService) => {
        const getStatusColor = (s: string) => {
            if (s === 'Healthy') return 'success';
            if (s === 'Mixed') return 'processing';
            if (s === 'Stopped') return 'default';
            if (s === 'Error') return 'error';
            return 'default';
        };

        // 计算总实例数
        const totalPods = record.versions.reduce((sum, v) => sum + v.pods.length, 0);
        const runningPods = record.versions.reduce(
            (sum, v) => sum + v.pods.filter(p => p.status === 'Running').length,
            0
        );

        return (
            <Space size={4}>
                <Badge status={getStatusColor(status) as any} />
                <span>{status}</span>
                <span className="text-gray-400 text-xs">({runningPods}/{totalPods})</span>
            </Space>
        );
    };

    const columns = [
        {
            title: '服务名称',
            dataIndex: 'name',
            key: 'name',
            render: (name: string, record: InferenceService) => (
                <a
                    onClick={() => navigate(`/inference/${record.id}`)}
                    className="font-medium text-tech-blue hover:underline cursor-pointer"
                >
                    {name}
                </a>
            ),
        },
        {
            title: '模型',
            key: 'model',
            render: (_: unknown, record: InferenceService) => {
                const mainVersion = record.versions.find(v => v.type === 'main');
                return (
                    <span className="font-mono text-xs text-gray-600">
                        {mainVersion?.config.model || '-'}
                    </span>
                );
            },
        },
        {
            title: '推理类型',
            dataIndex: 'type',
            key: 'type',
            width: 140,
            render: (type: string) => {
                const colorMap: Record<string, string> = {
                    'llm': 'blue',
                    'image-gen': 'purple',
                    'object-detection': 'orange',
                    'image-classification': 'green',
                    'text': 'cyan',
                    'vision': 'magenta',
                    'audio': 'pink',
                    'embedding': 'geekblue',
                    'custom': 'default',
                };
                const labelMap: Record<string, string> = {
                    'llm': 'LLM',
                    'image-gen': '绘图',
                    'object-detection': '检测',
                    'image-classification': '分类',
                    'text': '文本',
                    'vision': '视觉',
                    'audio': '语音',
                    'embedding': '向量',
                    'custom': '自定义',
                };
                return (
                    <Tag color={colorMap[type] || 'default'}>
                        {labelMap[type] || type}
                    </Tag>
                );
            },
        },
        {
            title: '服务分组',
            dataIndex: 'group',
            key: 'group',
            render: (text: string) => (
                <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded text-xs">{text}</span>
            ),
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string, record: InferenceService) => renderStatus(status, record),
        },
        {
            title: '版本',
            key: 'versions',
            width: 280,
            render: (_: unknown, record: InferenceService) => (
                <div className="flex flex-col items-start gap-1">
                    {record.versions.map(version => (
                        <VersionBadge
                            key={version.id}
                            version={version}
                            onStartStop={(action) => handleVersionAction(record.id, version.id, action)}
                        />
                    ))}
                </div>
            ),
        },
        {
            title: 'API端点',
            dataIndex: 'apiEndpoint',
            key: 'apiEndpoint',
            ellipsis: true,
            render: (url: string) => (
                <span className="font-mono text-xs text-gray-500">{url}</span>
            ),
        },
        {
            title: '创建者',
            dataIndex: 'user',
            key: 'user',
        },
        {
            title: '创建时间',
            dataIndex: 'createdAt',
            key: 'createdAt',
        },
        {
            title: '操作',
            key: 'action',
            width: 200,
            render: (_: unknown, record: InferenceService) => {
                const hasRunningVersion = record.versions.some(v => v.status === 'Running');

                const items = [
                    {
                        key: 'playground',
                        label: '推理',
                        icon: <RocketOutlined />,
                        onClick: () => navigate(`/inference/${record.id}/playground`),
                    },
                    {
                        key: 'delete',
                        label: '删除',
                        icon: <DeleteOutlined />,
                        danger: true,
                        disabled: hasRunningVersion,
                    },
                ];

                return (
                    <Space size="small">
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<RocketOutlined />}
                            className="p-0 text-tech-purple"
                            onClick={() => navigate(`/inference/${record.id}/playground`)}
                        >
                            推理
                        </ButtonPro>
                        <Dropdown menu={{ items }} trigger={['click']}>
                            <ButtonPro type="text" size="small" icon={<SettingOutlined />} className="p-0 text-gray-500" />
                        </Dropdown>
                    </Space>
                );
            },
        },
    ];

    return (
        <PageContainer maxWidth="max-w-full">
            <CardPro
                className="min-h-[600px] shadow-sm"
                title={
                    <div className="flex items-center gap-4">
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                            推理服务
                        </span>
                        <RocketOutlined className="text-tech-blue" />
                    </div>
                }
                extra={
                    <Space>
                        <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
                        <ButtonPro type="primary" icon={<PlusOutlined />} gradient onClick={() => navigate('/inference/new')}>
                            部署服务
                        </ButtonPro>
                    </Space>
                }
            >
                <TablePro dataSource={services} columns={columns} pagination={{ pageSize: 10 }} storageKey="inference" />
            </CardPro>
        </PageContainer>
    );
};

export default InferencePage;
