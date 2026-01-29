import React, { useState, useMemo } from 'react';
import { Breadcrumb, Tabs, Tag, Badge, Descriptions, Slider, InputNumber, Select, Table, Space, Progress, Switch, Input, Modal, Form, message, Popconfirm } from 'antd';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
    SettingOutlined,
    RocketOutlined,
    PlayCircleOutlined,
    PauseCircleOutlined,
    DeleteOutlined,
    PlusOutlined,
    ApiOutlined,
    BranchesOutlined,
    CloudServerOutlined,
    FileTextOutlined,
    DashboardOutlined,
    CopyOutlined,
    ExpandOutlined,
    ReloadOutlined,
    ExperimentOutlined,
} from '@ant-design/icons';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { getInferenceService } from '../data/mockInference';
import type { InferenceService, InferenceVersion } from '../types/inferenceTypes';

// 流量配置颜色
const TRAFFIC_COLORS = ['#3b82f6', '#f97316', '#a855f7', '#10b981', '#ef4444', '#6366f1'];

// 版本类型选项
const versionTypeOptions = [
    { value: 'main', label: '主版本' },
    { value: 'canary', label: '灰度版本' },
    { value: 'ab', label: 'AB测试' },
    { value: 'custom', label: '自定义版本' },
];

// 新建版本弹窗
const CreateVersionModal: React.FC<{
    open: boolean;
    onClose: () => void;
    onCreate: (values: any) => void;
}> = ({ open, onClose, onCreate }) => {
    const [form] = Form.useForm();

    return (
        <Modal
            title="新建版本"
            open={open}
            onCancel={onClose}
            onOk={() => {
                form.validateFields().then(values => {
                    onCreate(values);
                    form.resetFields();
                    onClose();
                });
            }}
            width={500}
        >
            <Form form={form} layout="vertical" className="mt-4">
                <Form.Item name="name" label="版本名称" rules={[{ required: true, message: '请输入版本名称' }]}>
                    <Input placeholder="例如：v1.2.0-beta" />
                </Form.Item>
                <Form.Item name="type" label="版本类型" rules={[{ required: true }]} initialValue="canary">
                    <Select options={versionTypeOptions} />
                </Form.Item>
                <Form.Item name="replicas" label="实例数" rules={[{ required: true }]} initialValue={1}>
                    <InputNumber min={1} max={10} className="w-full" />
                </Form.Item>
                <Form.Item name="image" label="镜像" rules={[{ required: true }]}>
                    <Input placeholder="例如：model:v1.2.0" />
                </Form.Item>
                <Form.Item name="trafficWeight" label="初始流量权重 (%)" initialValue={0}>
                    <Slider min={0} max={100} />
                </Form.Item>
            </Form>
        </Modal>
    );
};

// 版本管理Tab
const VersionManagementPanel: React.FC<{
    service: InferenceService;
    onVersionClick: (versionId: string) => void;
}> = ({ service, onVersionClick }) => {
    const [createModalOpen, setCreateModalOpen] = useState(false);

    const handleCreate = (values: any) => {
        console.log('创建版本:', values);
        message.success('版本创建成功');
    };

    const handleStartStop = (version: InferenceVersion, action: 'start' | 'stop') => {
        console.log(`${action} 版本:`, version.name);
        message.success(`${action === 'start' ? '启动' : '停止'}请求已发送`);
    };

    const handleOffline = (version: InferenceVersion) => {
        console.log('下线版本:', version.name);
        message.success('版本已下线');
    };

    const columns = [
        {
            title: '版本名称',
            dataIndex: 'name',
            key: 'name',
            render: (name: string, record: InferenceVersion) => (
                <a onClick={() => onVersionClick(record.id)} className="font-medium text-tech-blue hover:underline cursor-pointer">
                    {name}
                </a>
            ),
        },
        {
            title: '类型',
            dataIndex: 'type',
            key: 'type',
            render: (type: string) => {
                const colorMap: Record<string, string> = {
                    main: 'blue',
                    canary: 'orange',
                    ab: 'purple',
                    custom: 'default',
                };
                const labelMap: Record<string, string> = {
                    main: '主版本',
                    canary: '灰度',
                    ab: 'AB测试',
                    custom: '自定义',
                };
                return <Tag color={colorMap[type]}>{labelMap[type]}</Tag>;
            },
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const colorMap: Record<string, string> = {
                    Running: 'success',
                    Stopped: 'default',
                    Pending: 'warning',
                    Error: 'error',
                };
                return <Badge status={colorMap[status] as any} text={status} />;
            },
        },
        {
            title: '实例数',
            dataIndex: 'replicas',
            key: 'replicas',
            render: (replicas: number, record: InferenceVersion) => {
                const running = record.pods.filter(p => p.status === 'Running').length;
                return (
                    <span className="font-mono">
                        {running}/{replicas}
                    </span>
                );
            },
        },
        {
            title: '流量权重',
            dataIndex: 'trafficWeight',
            key: 'trafficWeight',
            render: (weight: number) => (
                <div className="flex items-center gap-2">
                    <Progress percent={weight} size="small" className="w-20 mb-0" showInfo={false} />
                    <span className="font-mono text-xs">{weight}%</span>
                </div>
            ),
        },
        {
            title: '镜像',
            key: 'image',
            ellipsis: true,
            render: (_: unknown, record: InferenceVersion) => (
                <span className="font-mono text-xs text-gray-500">{record.config.image}</span>
            ),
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
            render: (_: unknown, record: InferenceVersion) => {
                const isRunning = record.status === 'Running';
                const isMain = record.type === 'main';

                return (
                    <Space size="small">
                        <ButtonPro
                            type="text"
                            size="small"
                            icon={<PlayCircleOutlined />}
                            disabled={isRunning}
                            onClick={() => handleStartStop(record, 'start')}
                        >
                            启动
                        </ButtonPro>
                        <ButtonPro
                            type="text"
                            size="small"
                            icon={<PauseCircleOutlined />}
                            disabled={!isRunning}
                            onClick={() => handleStartStop(record, 'stop')}
                        >
                            停止
                        </ButtonPro>
                        <Popconfirm
                            title="确定下线此版本？"
                            description="下线后将删除所有实例，此操作不可恢复"
                            onConfirm={() => handleOffline(record)}
                            disabled={isMain}
                        >
                            <ButtonPro type="text" size="small" danger icon={<DeleteOutlined />} disabled={isMain || isRunning}>
                                下线
                            </ButtonPro>
                        </Popconfirm>
                    </Space>
                );
            },
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">版本列表</h3>
                    <p className="text-gray-500 text-sm mt-1">管理推理服务的多个版本，支持灰度发布和AB测试</p>
                </div>
                <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
                    新建版本
                </ButtonPro>
            </div>

            <Table
                dataSource={service.versions}
                columns={columns}
                rowKey="id"
                pagination={false}
                className="shadow-sm rounded-lg overflow-hidden"
            />

            <CreateVersionModal
                open={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                onCreate={handleCreate}
            />
        </div>
    );
};

// 流量配置Tab
const TrafficConfigPanel: React.FC<{ service: InferenceService }> = ({ service }) => {
    const [weights, setWeights] = useState<Record<string, number>>(
        Object.fromEntries(service.versions.map(v => [v.id, v.trafficWeight]))
    );

    const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);

    const pieData = service.versions.map((v, i) => ({
        name: v.name,
        value: weights[v.id] || 0,
        color: TRAFFIC_COLORS[i % TRAFFIC_COLORS.length],
    }));

    const handleWeightChange = (versionId: string, value: number) => {
        setWeights(prev => ({ ...prev, [versionId]: value }));
    };

    const handleApply = () => {
        if (totalWeight !== 100) {
            message.error('流量权重总和必须等于100%');
            return;
        }
        console.log('应用流量配置:', weights);
        message.success('流量配置已应用');
    };

    return (
        <div className="space-y-6">
            <CardPro title={<><BranchesOutlined className="mr-2 text-tech-blue" />流量分配</>}>
                <div className="flex gap-8">
                    {/* 左侧：配置表 */}
                    <div className="flex-1 space-y-4">
                        {service.versions.map((version, index) => (
                            <div key={version.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length] }}
                                />
                                <div className="w-32">
                                    <div className="font-medium text-gray-800">{version.name}</div>
                                    <div className="text-xs text-gray-400">{version.type}</div>
                                </div>
                                <Slider
                                    min={0}
                                    max={100}
                                    value={weights[version.id]}
                                    onChange={(v) => handleWeightChange(version.id, v)}
                                    className="flex-1"
                                />
                                <InputNumber
                                    min={0}
                                    max={100}
                                    value={weights[version.id]}
                                    onChange={(v) => handleWeightChange(version.id, v || 0)}
                                    className="w-20"
                                    suffix="%"
                                />
                            </div>
                        ))}

                        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                            <div className="flex items-center gap-2">
                                <span className="text-gray-600">总计:</span>
                                <span className={`font-bold ${totalWeight === 100 ? 'text-green-600' : 'text-red-500'}`}>
                                    {totalWeight}%
                                </span>
                                {totalWeight !== 100 && (
                                    <span className="text-red-500 text-xs">(需要100%)</span>
                                )}
                            </div>
                            <ButtonPro type="primary" onClick={handleApply} disabled={totalWeight !== 100}>
                                应用配置
                            </ButtonPro>
                        </div>
                    </div>

                    {/* 右侧：饼图 */}
                    <div className="w-80">
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label={({ name, value }) => `${name}: ${value}%`}
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Legend />
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </CardPro>

            {/* AB测试配置 */}
            <CardPro title={<><ExperimentOutlined className="mr-2 text-tech-purple" />AB测试配置</>}>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">启用AB测试:</span>
                        <Switch defaultChecked />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">测试策略:</span>
                        <Select
                            defaultValue="random"
                            className="w-64"
                            options={[
                                { value: 'random', label: '随机分流' },
                                { value: 'user_id', label: '按用户ID分流' },
                                { value: 'header', label: '按请求头分流' },
                            ]}
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">测试周期:</span>
                        <Select
                            defaultValue="7d"
                            className="w-64"
                            options={[
                                { value: '1d', label: '1天' },
                                { value: '7d', label: '7天' },
                                { value: '14d', label: '14天' },
                                { value: '30d', label: '30天' },
                            ]}
                        />
                    </div>
                </div>
            </CardPro>
        </div>
    );
};

// 日志Tab
const LogsPanel: React.FC<{ service: InferenceService }> = ({ service }) => {
    const [selectedVersion, setSelectedVersion] = useState(service.versions[0]?.id || '');
    const [selectedPod, setSelectedPod] = useState('');

    const currentVersion = service.versions.find(v => v.id === selectedVersion);
    const pods = currentVersion?.pods || [];

    // 切换版本时重置Pod选择
    React.useEffect(() => {
        if (pods.length > 0 && !pods.find(p => p.name === selectedPod)) {
            setSelectedPod(pods[0].name);
        }
    }, [selectedVersion, pods, selectedPod]);

    // Mock日志
    const mockLogs = [
        '[2023-10-28 14:30:00] INFO - Server started on port 8080',
        '[2023-10-28 14:30:01] INFO - Model loaded successfully',
        '[2023-10-28 14:30:05] INFO - Received inference request',
        '[2023-10-28 14:30:06] INFO - Request processed in 124ms',
        '[2023-10-28 14:31:00] WARN - High memory usage: 85%',
        '[2023-10-28 14:32:00] INFO - Received inference request',
        '[2023-10-28 14:32:01] INFO - Request processed in 98ms',
    ];

    return (
        <div className="space-y-4">
            <div className="flex gap-4 items-center">
                <div className="flex items-center gap-2">
                    <span className="text-gray-600">版本:</span>
                    <Select
                        value={selectedVersion}
                        onChange={setSelectedVersion}
                        className="w-40"
                        options={service.versions.map(v => ({ value: v.id, label: v.name }))}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-gray-600">Pod:</span>
                    <Select
                        value={selectedPod}
                        onChange={setSelectedPod}
                        className="w-64"
                        options={pods.map(p => ({
                            value: p.name,
                            label: (
                                <span className="flex items-center gap-2">
                                    <Badge status={p.status === 'Running' ? 'success' : 'default'} />
                                    {p.name}
                                </span>
                            ),
                        }))}
                    />
                </div>
                <div className="flex-1" />
                <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
                <ButtonPro icon={<FileTextOutlined />}>下载日志</ButtonPro>
            </div>

            <div className="bg-gray-900 rounded-lg p-6 font-mono text-xs text-gray-300 h-[500px] overflow-auto">
                {mockLogs.map((log, i) => (
                    <div key={i} className="mb-1 hover:bg-gray-800/50 px-2 py-0.5 -mx-2 rounded">
                        {log}
                    </div>
                ))}
                <div className="animate-pulse text-tech-blue font-bold">_</div>
            </div>
        </div>
    );
};

// 监控Tab
const MonitoringPanel: React.FC<{ service: InferenceService }> = ({ service }) => {
    const [selectedVersion, setSelectedVersion] = useState(service.versions[0]?.id || '');

    // Mock监控数据
    const mockData = useMemo(() => {
        const now = Date.now();
        return Array.from({ length: 20 }, (_, i) => {
            const time = new Date(now - (20 - i) * 60000);
            return {
                time: `${time.getHours()}:${time.getMinutes().toString().padStart(2, '0')}`,
                qps: Math.floor(Math.random() * 100) + 50,
                latency: Math.floor(Math.random() * 50) + 80,
                errorRate: Math.random() * 0.5,
            };
        });
    }, [selectedVersion]);

    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-center">
                <div className="flex items-center gap-2">
                    <span className="text-gray-600">版本:</span>
                    <Select
                        value={selectedVersion}
                        onChange={setSelectedVersion}
                        className="w-40"
                        options={service.versions.map(v => ({ value: v.id, label: v.name }))}
                    />
                </div>
                <div className="flex-1" />
                <Select defaultValue="1h" className="w-32" options={[
                    { value: '1h', label: '最近1小时' },
                    { value: '6h', label: '最近6小时' },
                    { value: '24h', label: '最近24小时' },
                ]} />
                <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
            </div>

            <div className="grid grid-cols-3 gap-4">
                {/* QPS */}
                <CardPro className="shadow-sm">
                    <div className="text-xs text-gray-500 mb-2">QPS (请求/秒)</div>
                    <div className="h-40">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={mockData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} />
                                <Tooltip />
                                <Area type="monotone" dataKey="qps" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </CardPro>

                {/* Latency */}
                <CardPro className="shadow-sm">
                    <div className="text-xs text-gray-500 mb-2">延迟 (ms)</div>
                    <div className="h-40">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={mockData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} />
                                <Tooltip />
                                <Area type="monotone" dataKey="latency" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </CardPro>

                {/* Error Rate */}
                <CardPro className="shadow-sm">
                    <div className="text-xs text-gray-500 mb-2">错误率 (%)</div>
                    <div className="h-40">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={mockData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} />
                                <Tooltip />
                                <Area type="monotone" dataKey="errorRate" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </CardPro>
            </div>
        </div>
    );
};

// API配置Tab
const ApiConfigPanel: React.FC<{ service: InferenceService }> = ({ service }) => {
    return (
        <div className="space-y-6">
            <CardPro title={<><ApiOutlined className="mr-2 text-tech-blue" />API端点</>}>
                <Descriptions column={1} bordered size="small">
                    <Descriptions.Item label="推理URL">
                        <div className="flex items-center gap-2">
                            <code className="bg-gray-100 px-2 py-1 rounded font-mono text-sm flex-1">
                                {service.apiEndpoint}
                            </code>
                            <ButtonPro type="text" icon={<CopyOutlined />} size="small" />
                        </div>
                    </Descriptions.Item>
                    <Descriptions.Item label="子路径">
                        <code className="bg-gray-100 px-2 py-1 rounded font-mono text-sm">
                            {service.gatewayConfig.subpath || '/'}
                        </code>
                    </Descriptions.Item>
                </Descriptions>
            </CardPro>

            <CardPro title={<><CloudServerOutlined className="mr-2 text-tech-green" />网关配置</>}>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">启用网关:</span>
                        <Switch checked={service.gatewayConfig.enabled} />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">限流 (QPS):</span>
                        <InputNumber value={service.gatewayConfig.rateLimit} className="w-40" />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">超时时间 (s):</span>
                        <InputNumber value={service.gatewayConfig.timeout} className="w-40" />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">认证方式:</span>
                        <Select
                            value={service.gatewayConfig.authType}
                            className="w-40"
                            options={[
                                { value: 'none', label: '无认证' },
                                { value: 'apiKey', label: 'API Key' },
                                { value: 'oauth', label: 'OAuth' },
                            ]}
                        />
                    </div>
                </div>
            </CardPro>

            <CardPro title={<><SettingOutlined className="mr-2 text-tech-purple" />API绑定</>}>
                <div className="text-gray-500 text-center py-8">
                    暂无绑定的外部API
                    <div className="mt-4">
                        <ButtonPro icon={<PlusOutlined />}>添加绑定</ButtonPro>
                    </div>
                </div>
            </CardPro>
        </div>
    );
};

// 主页面组件
const InferenceDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('versions');

    const service = getInferenceService(id || '');

    if (!service) {
        return (
            <PageContainer>
                <div className="text-center py-20 text-gray-500">推理服务不存在</div>
            </PageContainer>
        );
    }

    const handleVersionClick = (versionId: string) => {
        navigate(`/inference/${id}/version/${versionId}`);
    };

    const tabItems = [
        {
            key: 'versions',
            label: <span><BranchesOutlined className="mr-1" />版本管理</span>,
            children: <VersionManagementPanel service={service} onVersionClick={handleVersionClick} />,
        },
        {
            key: 'traffic',
            label: <span><BranchesOutlined className="mr-1" />流量配置</span>,
            children: <TrafficConfigPanel service={service} />,
        },
        {
            key: 'logs',
            label: <span><FileTextOutlined className="mr-1" />日志</span>,
            children: <LogsPanel service={service} />,
        },
        {
            key: 'monitoring',
            label: <span><DashboardOutlined className="mr-1" />监控</span>,
            children: <MonitoringPanel service={service} />,
        },
        {
            key: 'api',
            label: <span><ApiOutlined className="mr-1" />API配置</span>,
            children: <ApiConfigPanel service={service} />,
        },
    ];

    // 计算统计
    const totalPods = service.versions.reduce((sum, v) => sum + v.pods.length, 0);
    const runningPods = service.versions.reduce(
        (sum, v) => sum + v.pods.filter(p => p.status === 'Running').length, 0
    );

    return (
        <PageContainer maxWidth="max-w-full">
            <Breadcrumb
                items={[
                    { title: <Link to="/inference">推理服务</Link> },
                    { title: service.name },
                ]}
                className="mb-6"
            />

            {/* 头部信息 */}
            <CardPro className="mb-6 shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-2xl font-bold text-gray-800">{service.name}</h1>
                            <Badge
                                status={service.status === 'Healthy' ? 'success' : service.status === 'Mixed' ? 'processing' : 'error'}
                                text={service.status}
                            />
                            <Tag color="blue">{service.group}</Tag>
                        </div>
                        <div className="text-gray-500 text-sm space-x-4">
                            <span>版本数: {service.versions.length}</span>
                            <span>实例: {runningPods}/{totalPods}</span>
                            <span>创建者: {service.user}</span>
                            <span>创建时间: {service.createdAt}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <ButtonPro
                            type="primary"
                            gradient
                            icon={<RocketOutlined />}
                            onClick={() => navigate(`/inference/${id}/playground`)}
                        >
                            推理测试
                        </ButtonPro>
                        <ButtonPro icon={<ExpandOutlined />} onClick={() => navigate(`/inference/${id}/playground`)}>
                            全屏推理
                        </ButtonPro>
                    </div>
                </div>
            </CardPro>

            {/* Tabs */}
            <CardPro className="shadow-sm">
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} size="large" />
            </CardPro>
        </PageContainer>
    );
};

export default InferenceDetailPage;
