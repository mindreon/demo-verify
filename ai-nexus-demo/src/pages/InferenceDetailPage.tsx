import React, { useState, useMemo } from 'react';
import { Breadcrumb, Tabs, Tag, Badge, Slider, InputNumber, Select, Table, Space, Progress, Switch, Dropdown, message, Tooltip as AntTooltip } from 'antd';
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
    LockOutlined,
    UnlockOutlined,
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

// 版本管理Tab
const VersionManagementPanel: React.FC<{
    service: InferenceService;
    onVersionClick: (versionId: string) => void;
    onCreateVersion: () => void;
}> = ({ service, onVersionClick, onCreateVersion }) => {

    const handleStartStop = (version: InferenceVersion, action: 'start' | 'stop') => {
        console.log(`${action} 版本:`, version.name);
        message.success(`${action === 'start' ? '启动' : '停止'}请求已发送`);
    };

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _handleOffline = (version: InferenceVersion) => {
        console.log('下线版本:', version.name);
        message.success('版本已下线');
    };

    // 参考微调列表的状态渲染
    const renderStatus = (status: string, pods: InferenceVersion['pods']) => {

        const limit = Math.min(pods.length || 1, 5);
        const dots = [];
        for (let i = 0; i < limit; i++) {
            const podStatus = pods[i]?.status || status;
            let dotColor = 'default';
            if (podStatus === 'Running') dotColor = 'processing';
            else if (podStatus === 'Pending') dotColor = 'warning';
            else if (podStatus === 'Error') dotColor = 'error';
            dots.push(<Badge key={i} status={dotColor as any} />);
        }

        return (
            <Space size={2}>
                {dots}
                <span className="ml-1">{status}</span>
            </Space>
        );
    };

    // 参考微调列表的实例数渲染 - 可下拉查看Pod状态
    const renderReplicas = (version: InferenceVersion) => {
        const running = version.pods.filter(p => p.status === 'Running').length;
        const total = version.replicas;

        if (version.pods.length <= 1) {
            return <span className="font-mono">{running}/{total}</span>;
        }

        const items = version.pods.map((pod, idx) => {
            let badgeStatus = 'default';
            if (pod.status === 'Running') badgeStatus = 'processing';
            else if (pod.status === 'Pending') badgeStatus = 'warning';
            else if (pod.status === 'Error') badgeStatus = 'error';

            return {
                key: `${idx}`,
                label: (
                    <div className="flex items-center justify-between gap-3 min-w-[200px]">
                        <span className="font-mono text-gray-600 text-xs">{pod.name.split('-').slice(-2).join('-')}</span>
                        <Badge status={badgeStatus as any} text={pod.status} />
                    </div>
                )
            };
        });

        return (
            <Dropdown menu={{ items }} placement="bottom">
                <span className="cursor-pointer font-medium text-tech-blue bg-blue-50 px-2 py-0.5 rounded border border-blue-100 hover:bg-blue-100 transition-colors">
                    {running}/{total} ▾
                </span>
            </Dropdown>
        );
    };

    const columns = [
        {
            title: '版本名称',
            dataIndex: 'name',
            key: 'name',
            render: (name: string, record: InferenceVersion) => (
                <a onClick={() => onVersionClick(record.id)} className="font-medium text-tech-blue hover:underline cursor-pointer">{name}</a>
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
            render: (status: string, record: InferenceVersion) => renderStatus(status, record.pods),
        },
        {
            title: '实例数',
            key: 'replicas',
            render: (_: unknown, record: InferenceVersion) => renderReplicas(record),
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

                const moreItems = [
                    {
                        key: 'offline',
                        label: '下线',
                        icon: <DeleteOutlined />,
                        danger: true,
                        disabled: isMain || isRunning,
                    },
                ];

                return (
                    <Space size="small">
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<PlayCircleOutlined />}
                            className="p-0 text-tech-blue"
                            disabled={isRunning}
                            onClick={() => handleStartStop(record, 'start')}
                        >
                            启动
                        </ButtonPro>
                        <ButtonPro
                            type="link"
                            size="small"
                            icon={<PauseCircleOutlined />}
                            className="p-0 text-gray-500"
                            disabled={!isRunning}
                            onClick={() => handleStartStop(record, 'stop')}
                        >
                            停止
                        </ButtonPro>
                        <Dropdown menu={{ items: moreItems }} trigger={['click']}>
                            <ButtonPro type="text" size="small" icon={<SettingOutlined />} className="p-0 text-gray-500" />
                        </Dropdown>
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
                <ButtonPro type="primary" icon={<PlusOutlined />} onClick={onCreateVersion}>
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
        </div>
    );
};

// 流量配置Tab
const TrafficConfigPanel: React.FC<{ service: InferenceService }> = ({ service }) => {
    // 分离普通版本和AB测试版本
    const normalVersions = service.versions.filter(v => v.type !== 'ab');
    const abVersions = service.versions.filter(v => v.type === 'ab');

    const [weights, setWeights] = useState<Record<string, number>>(
        Object.fromEntries(normalVersions.map(v => [v.id, v.trafficWeight]))
    );

    // 锁定的版本
    const [lockedVersions, setLockedVersions] = useState<Set<string>>(new Set());

    // AB测试分流比例（独立的）
    const [abSampleRate, setAbSampleRate] = useState(5);

    const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);

    // 切换锁定状态
    const toggleLock = (versionId: string) => {
        setLockedVersions(prev => {
            const next = new Set(prev);
            if (next.has(versionId)) {
                next.delete(versionId);
            } else {
                next.add(versionId);
            }
            return next;
        });
    };

    // 智能调整权重 - 调整一个版本时自动平衡其他未锁定版本
    const handleWeightChange = (versionId: string, newValue: number) => {
        const oldValue = weights[versionId];
        const diff = newValue - oldValue;

        // 获取其他未锁定版本（不包括当前调整的和已锁定的）
        const adjustableVersions = normalVersions.filter(
            v => v.id !== versionId && !lockedVersions.has(v.id)
        );
        const adjustableTotal = adjustableVersions.reduce((sum, v) => sum + weights[v.id], 0);

        if (adjustableTotal === 0 && diff > 0) {
            // 没有可调整的版本或都是0，不能再增加
            return;
        }

        // 按比例分配差值给其他未锁定版本
        const newWeights: Record<string, number> = { ...weights, [versionId]: Math.max(0, Math.min(100, newValue)) };

        if (diff !== 0 && adjustableVersions.length > 0) {
            let remainingDiff = -diff;
            adjustableVersions.forEach((v, idx) => {
                const proportion = adjustableTotal > 0 ? weights[v.id] / adjustableTotal : 1 / adjustableVersions.length;
                let adjustment = Math.round(remainingDiff * proportion);

                // 最后一个版本承担剩余
                if (idx === adjustableVersions.length - 1) {
                    // 计算锁定版本的总流量
                    const lockedTotal = normalVersions
                        .filter(v => lockedVersions.has(v.id))
                        .reduce((sum, v) => sum + weights[v.id], 0);
                    // 当前已分配的（新值 + 已处理的可调整版本）
                    const currentAllocated = newWeights[versionId] +
                        adjustableVersions.slice(0, idx).reduce((sum, av) => sum + newWeights[av.id], 0);
                    adjustment = 100 - lockedTotal - currentAllocated - weights[v.id];
                    adjustment = Math.max(-weights[v.id], adjustment); // 不能减到负数
                }

                newWeights[v.id] = Math.max(0, Math.min(100, weights[v.id] + adjustment));
            });
        }

        // 确保总和为100
        const finalTotal = Object.values(newWeights).reduce((sum, w) => sum + w, 0);
        if (finalTotal !== 100 && adjustableVersions.length > 0) {
            const lastVersion = adjustableVersions[adjustableVersions.length - 1];
            newWeights[lastVersion.id] += (100 - finalTotal);
            newWeights[lastVersion.id] = Math.max(0, newWeights[lastVersion.id]);
        }

        setWeights(newWeights);
    };

    const handleApply = () => {
        if (totalWeight !== 100) {
            message.error('流量权重总和必须等于100%');
            return;
        }
        console.log('应用流量配置:', weights);
        console.log('AB测试分流比例:', abSampleRate);
        message.success('流量配置已应用');
    };

    return (
        <div className="space-y-6">
            {/* 主版本/灰度流量分配 */}
            <CardPro title={<><BranchesOutlined className="mr-2 text-tech-blue" />主流量分配</>}>
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                    💡 拖动滑块调整版本流量，系统会自动平衡其他版本，保持总和 <span className="font-bold">100%</span>。AB测试版本使用独立通道，不参与此分配。
                </div>

                {/* 可视化流量分布条 */}
                <div className="mb-6">
                    <div className="text-sm font-medium text-gray-600 mb-2">流量分布预览</div>
                    <div className="h-10 rounded-lg overflow-hidden flex shadow-inner border border-gray-200">
                        {normalVersions.map((version, index) => {
                            const weight = weights[version.id] || 0;
                            if (weight === 0) return null;
                            return (
                                <div
                                    key={version.id}
                                    className="h-full flex items-center justify-center text-white text-xs font-medium transition-all duration-300 relative group"
                                    style={{
                                        width: `${weight}%`,
                                        backgroundColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length],
                                        minWidth: weight > 0 ? '30px' : '0',
                                    }}
                                >
                                    {weight >= 10 && (
                                        <span className="drop-shadow">{version.name}: {weight}%</span>
                                    )}
                                    {/* Tooltip for small segments */}
                                    {weight < 10 && weight > 0 && (
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                            {version.name}: {weight}%
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 配置项 */}
                <div className="space-y-3">
                    {normalVersions.map((version, index) => (
                        <div
                            key={version.id}
                            className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all"
                        >
                            <div
                                className="w-4 h-4 rounded-full shadow-sm flex-shrink-0"
                                style={{ backgroundColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length] }}
                            />
                            <div className="w-36 flex-shrink-0">
                                <div className="font-medium text-gray-800">{version.name}</div>
                                <div className="text-xs text-gray-400">
                                    {version.type === 'main' ? '主版本' : version.type === 'canary' ? '灰度' : '自定义'}
                                    {version.status === 'Running' && <Badge status="success" className="ml-2" />}
                                </div>
                            </div>
                            <div className="flex-1 px-2">
                                <Slider
                                    min={0}
                                    max={100}
                                    value={weights[version.id]}
                                    onChange={(v) => handleWeightChange(version.id, v)}
                                    tooltip={{ formatter: (v) => `${v}%` }}
                                    trackStyle={{ backgroundColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length] }}
                                    handleStyle={{ borderColor: TRAFFIC_COLORS[index % TRAFFIC_COLORS.length] }}
                                />
                            </div>
                            <div className="w-24 flex-shrink-0">
                                <InputNumber
                                    min={0}
                                    max={100}
                                    value={weights[version.id]}
                                    onChange={(v) => handleWeightChange(version.id, v || 0)}
                                    className="w-full"
                                    suffix="%"
                                    controls={false}
                                />
                            </div>
                            {/* 快捷按钮 */}
                            <div className="flex gap-1 flex-shrink-0">
                                <ButtonPro
                                    size="small"
                                    type="text"
                                    className="text-xs px-2"
                                    onClick={() => handleWeightChange(version.id, 0)}
                                    disabled={weights[version.id] === 0}
                                >
                                    0%
                                </ButtonPro>
                                <ButtonPro
                                    size="small"
                                    type="text"
                                    className="text-xs px-2"
                                    onClick={() => handleWeightChange(version.id, 100)}
                                    disabled={weights[version.id] === 100}
                                >
                                    100%
                                </ButtonPro>
                                {/* 锁定按钮 */}
                                <AntTooltip title={lockedVersions.has(version.id) ? '点击解锁，参与自动平衡' : '点击锁定，不参与自动平衡'}>
                                    <ButtonPro
                                        size="small"
                                        type={lockedVersions.has(version.id) ? 'primary' : 'text'}
                                        className={`text-xs px-2 ${lockedVersions.has(version.id) ? '' : 'text-gray-400'}`}
                                        onClick={() => toggleLock(version.id)}
                                        icon={lockedVersions.has(version.id) ? <LockOutlined /> : <UnlockOutlined />}
                                    />
                                </AntTooltip>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 底部操作栏 */}
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500">当前总计:</span>
                            <span className={`text-xl font-bold ${totalWeight === 100 ? 'text-green-600' : 'text-red-500'}`}>
                                {totalWeight}%
                            </span>
                            {totalWeight === 100 ? (
                                <span className="text-green-600 text-xs">✓ 配置有效</span>
                            ) : (
                                <span className="text-red-500 text-xs">需要调整为100%</span>
                            )}
                        </div>
                        <ButtonPro
                            size="small"
                            type="text"
                            onClick={() => {
                                // 平均分配
                                const avg = Math.floor(100 / normalVersions.length);
                                const remainder = 100 - avg * normalVersions.length;
                                const newWeights: Record<string, number> = {};
                                normalVersions.forEach((v, i) => {
                                    newWeights[v.id] = avg + (i === 0 ? remainder : 0);
                                });
                                setWeights(newWeights);
                            }}
                        >
                            平均分配
                        </ButtonPro>
                        <ButtonPro
                            size="small"
                            type="text"
                            onClick={() => {
                                // 全量切主版本
                                const newWeights: Record<string, number> = {};
                                normalVersions.forEach((v) => {
                                    newWeights[v.id] = v.type === 'main' ? 100 : 0;
                                });
                                setWeights(newWeights);
                            }}
                        >
                            全量主版本
                        </ButtonPro>
                    </div>
                    <ButtonPro
                        type="primary"
                        gradient
                        onClick={handleApply}
                        disabled={totalWeight !== 100}
                        className="px-8"
                    >
                        应用配置
                    </ButtonPro>
                </div>
            </CardPro>

            {/* AB测试配置 - 独立流量 */}
            <CardPro title={<><ExperimentOutlined className="mr-2 text-tech-purple" />AB测试配置 (独立流量)</>}>
                <div className="mb-4 p-3 bg-purple-50 border border-purple-100 rounded-lg text-sm text-purple-700">
                    🧪 AB测试版本使用<span className="font-bold">独立的流量通道</span>，系统会随机将部分请求分流到AB测试版本，用于与主版本进行效果对比。
                </div>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">启用AB测试:</span>
                        <Switch defaultChecked={abVersions.length > 0} />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32">分流比例:</span>
                        <Slider
                            min={1}
                            max={50}
                            value={abSampleRate}
                            onChange={setAbSampleRate}
                            className="w-48"
                        />
                        <InputNumber
                            min={1}
                            max={50}
                            value={abSampleRate}
                            onChange={(v) => setAbSampleRate(v || 5)}
                            className="w-20"
                            suffix="%"
                        />
                        <span className="text-gray-400 text-sm">的请求会随机进入AB测试</span>
                    </div>

                    {abVersions.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="text-sm font-medium text-gray-700 mb-3">AB测试版本列表</div>
                            <div className="space-y-2">
                                {abVersions.map(v => (
                                    <div key={v.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <Tag color="purple">AB测试</Tag>
                                            <span className="font-medium">{v.name}</span>
                                        </div>
                                        <Badge status={v.status === 'Running' ? 'success' : 'default'} text={v.status} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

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
    const [selectedPod, setSelectedPod] = useState('');

    const currentVersion = service.versions.find(v => v.id === selectedVersion);
    const pods = currentVersion?.pods || [];

    // 自动选择第一个Pod
    React.useEffect(() => {
        if (pods.length > 0 && !pods.find(p => p.name === selectedPod)) {
            setSelectedPod(pods[0].name);
        }
    }, [selectedVersion, pods, selectedPod]);

    // Mock服务级监控数据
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

    // Mock Pod级监控数据
    const podMetrics = useMemo(() => {
        const now = Date.now();
        return Array.from({ length: 20 }, (_, i) => {
            const time = new Date(now - (20 - i) * 60000);
            return {
                time: `${time.getHours()}:${time.getMinutes().toString().padStart(2, '0')}`,
                cpu: Math.floor(Math.random() * 30) + 20,
                memory: Math.floor(Math.random() * 20) + 40,
                gpu: Math.floor(Math.random() * 40) + 50,
                networkIn: Math.floor(Math.random() * 500),
                networkOut: Math.floor(Math.random() * 300),
            };
        });
    }, [selectedPod]);

    return (
        <div className="space-y-6">
            {/* 服务级监控 */}
            <CardPro title={<><DashboardOutlined className="mr-2 text-tech-blue" />服务监控</>}>
                <div className="flex gap-4 items-center mb-4">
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
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                        <div className="text-xs text-gray-500 mb-2">QPS (请求/秒)</div>
                        <div className="h-36">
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
                    </div>

                    {/* Latency */}
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                        <div className="text-xs text-gray-500 mb-2">延迟 (ms)</div>
                        <div className="h-36">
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
                    </div>

                    {/* Error Rate */}
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                        <div className="text-xs text-gray-500 mb-2">错误率 (%)</div>
                        <div className="h-36">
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
                    </div>
                </div>
            </CardPro>

            {/* Pod级监控 */}
            <CardPro title={<><CloudServerOutlined className="mr-2 text-tech-green" />实例监控</>}>
                {/* Pod选择列表 */}
                <div className="flex gap-3 mb-4 overflow-x-auto pb-2">
                    {pods.map(pod => (
                        <div
                            key={pod.name}
                            onClick={() => setSelectedPod(pod.name)}
                            className={`min-w-[180px] p-3 rounded-lg border cursor-pointer transition-all ${selectedPod === pod.name
                                ? 'border-tech-blue bg-blue-50 shadow-sm'
                                : 'border-gray-200 bg-white hover:border-blue-200'
                                }`}
                        >
                            <div className="flex items-center gap-2">
                                <Badge status={pod.status === 'Running' ? 'success' : 'default'} />
                                <span className={`font-medium text-sm ${selectedPod === pod.name ? 'text-tech-blue' : 'text-gray-700'}`}>
                                    {pod.name.split('-').slice(-2).join('-')}
                                </span>
                            </div>
                            <div className="text-xs text-gray-400 mt-1 font-mono">{pod.ip}</div>
                        </div>
                    ))}
                </div>

                {selectedPod && (
                    <div className="grid grid-cols-2 gap-4">
                        {/* CPU */}
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-medium text-gray-500">CPU 使用率</span>
                                <span className="text-tech-blue font-mono font-bold">{podMetrics[podMetrics.length - 1].cpu}%</span>
                            </div>
                            <div className="h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={podMetrics}>
                                        <defs>
                                            <linearGradient id="colorCpuPod" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                        <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                                        <Tooltip />
                                        <Area type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCpuPod)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Memory */}
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-medium text-gray-500">内存使用率</span>
                                <span className="text-yellow-500 font-mono font-bold">{podMetrics[podMetrics.length - 1].memory}%</span>
                            </div>
                            <div className="h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={podMetrics}>
                                        <defs>
                                            <linearGradient id="colorMemPod" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#eab308" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                        <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                                        <Tooltip />
                                        <Area type="monotone" dataKey="memory" stroke="#eab308" strokeWidth={2} fillOpacity={1} fill="url(#colorMemPod)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* GPU */}
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-medium text-gray-500">GPU 利用率</span>
                                <div className="flex items-center gap-2">
                                    <Tag className="mr-0 font-mono text-[10px]" color="purple">Tesla V100</Tag>
                                    <span className="text-purple-600 font-mono font-bold">{podMetrics[podMetrics.length - 1].gpu}%</span>
                                </div>
                            </div>
                            <div className="h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={podMetrics}>
                                        <defs>
                                            <linearGradient id="colorGpuPod" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#9333ea" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                        <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                                        <Tooltip />
                                        <Area type="monotone" dataKey="gpu" stroke="#9333ea" strokeWidth={2} fillOpacity={1} fill="url(#colorGpuPod)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Network */}
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-medium text-gray-500">网络 I/O</span>
                                <div className="flex items-center gap-2 text-[10px] font-mono">
                                    <span className="text-green-600">↓ {podMetrics[podMetrics.length - 1].networkIn} KB/s</span>
                                    <span className="text-blue-500">↑ {podMetrics[podMetrics.length - 1].networkOut} KB/s</span>
                                </div>
                            </div>
                            <div className="h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={podMetrics}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                        <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                        <Tooltip />
                                        <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                                        <Area type="monotone" dataKey="networkIn" stroke="#16a34a" fill="#16a34a" fillOpacity={0.1} name="入站" />
                                        <Area type="monotone" dataKey="networkOut" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} name="出站" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                )}
            </CardPro>
        </div>
    );
};

// API配置Tab
const ApiConfigPanel: React.FC<{ service: InferenceService }> = ({ service }) => {
    const [containerPort, setContainerPort] = useState(8080);
    const [serviceProtocol, setServiceProtocol] = useState('HTTP');
    const [inferenceType, setInferenceType] = useState<string>('llm');

    // 根据推理类型生成对应的API端点和示例
    const getApiEndpointByType = (type: string) => {
        const baseUrl = 'http://inference.ai-nexus.com';
        switch (type) {
            case 'llm':
                return `${baseUrl}/v1/chat/completions`;
            case 'image-gen':
                return `${baseUrl}/v1/images/generations`;
            case 'vision':
                return `${baseUrl}/v1/images/analyze`;
            case 'audio':
                return `${baseUrl}/v1/audio/transcriptions`;
            case 'embedding':
                return `${baseUrl}/v1/embeddings`;
            default:
                return `${baseUrl}/v1/inference`;
        }
    };

    const getCodeExampleByType = (type: string) => {
        switch (type) {
            case 'llm':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${getApiEndpointByType(type)}"
)

response = client.chat.completions.create(
    model="${service.name}",
    messages=[
        {"role": "user", "content": "你好，请介绍一下你自己"}
    ]
)

print(response.choices[0].message.content)
# Usage: response.usage.prompt_tokens, response.usage.completion_tokens`,
                    curl: `curl ${getApiEndpointByType(type)} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${service.name}",
    "messages": [{"role": "user", "content": "你好"}]
  }'`
                };
            case 'image-gen':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${getApiEndpointByType(type)}"
)

response = client.images.generate(
    model="${service.name}",
    prompt="一只可爱的猫咪坐在花园里",
    n=1,           # 生成数量
    size="1024x1024"
)

print(response.data[0].url)
# 计量：生成次数、图片数量`,
                    curl: `curl ${getApiEndpointByType(type)} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${service.name}",
    "prompt": "一只可爱的猫咪坐在花园里",
    "n": 1,
    "size": "1024x1024"
  }'`
                };
            case 'vision':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${getApiEndpointByType(type)}"
)

response = client.chat.completions.create(
    model="${service.name}",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "描述这张图片"},
            {"type": "image_url", "image_url": {"url": "https://example.com/image.jpg"}}
        ]
    }]
)

print(response.choices[0].message.content)
# 计量：处理图片数量`,
                    curl: `curl ${getApiEndpointByType(type)} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${service.name}",
    "messages": [{
      "role": "user",
      "content": [
        {"type": "text", "text": "描述这张图片"},
        {"type": "image_url", "image_url": {"url": "https://..."}}
      ]
    }]
  }'`
                };
            case 'audio':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${getApiEndpointByType(type)}"
)

# 语音转文字
audio_file = open("speech.mp3", "rb")
response = client.audio.transcriptions.create(
    model="${service.name}",
    file=audio_file
)

print(response.text)
# 计量：音频时长（秒）`,
                    curl: `curl ${getApiEndpointByType(type)} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -F file="@speech.mp3" \\
  -F model="${service.name}"`
                };
            case 'embedding':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${getApiEndpointByType(type)}"
)

response = client.embeddings.create(
    model="${service.name}",
    input="要转换为向量的文本"
)

print(response.data[0].embedding)
# 计量：token数、向量数`,
                    curl: `curl ${getApiEndpointByType(type)} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${service.name}",
    "input": "要转换为向量的文本"
  }'`
                };
            default:
                return { python: '# 自定义接口', curl: '# 自定义接口' };
        }
    };

    const codeExample = getCodeExampleByType(inferenceType);

    // 推理类型配置
    const inferenceTypeConfig = {
        'llm': { icon: '🤖', label: 'LLM（大语言模型）', metrics: 'Token（prompt + completion）', color: 'blue' },
        'image-gen': { icon: '🎨', label: '图像生成', metrics: '生成次数、图片数量、分辨率', color: 'purple' },
        'vision': { icon: '👁️', label: '视觉/图像识别', metrics: '处理图片数量', color: 'green' },
        'audio': { icon: '🎵', label: '语音识别/合成', metrics: '音频时长（秒）', color: 'orange' },
        'embedding': { icon: '📊', label: 'Embedding 向量化', metrics: 'Token数、向量数', color: 'cyan' },
        'custom': { icon: '⚙️', label: '自定义', metrics: '自定义计量', color: 'gray' },
    };

    const currentTypeConfig = inferenceTypeConfig[inferenceType as keyof typeof inferenceTypeConfig] || inferenceTypeConfig.custom;

    return (
        <div className="space-y-6">
            {/* 推理类型配置 - 顶层独立配置 */}
            <CardPro title={<><RocketOutlined className="mr-2 text-tech-purple" />推理类型</>}>
                <div className="mb-4 p-3 bg-purple-50 border border-purple-100 rounded-lg text-sm text-purple-700">
                    ⚡ 推理类型决定API端点格式、调用方式和计量指标。请根据您部署的模型选择正确的类型。
                </div>
                <div className="grid grid-cols-3 gap-4">
                    {Object.entries(inferenceTypeConfig).map(([key, config]) => (
                        <div
                            key={key}
                            onClick={() => setInferenceType(key)}
                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${inferenceType === key
                                    ? 'border-tech-purple bg-purple-50 shadow-sm'
                                    : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <span className="text-2xl">{config.icon}</span>
                                <span className="font-medium text-gray-800">{config.label}</span>
                            </div>
                            <div className="text-xs text-gray-500">
                                计量方式：{config.metrics}
                            </div>
                        </div>
                    ))}
                </div>
            </CardPro>

            {/* API端点配置 - 根据类型动态变化 */}
            <CardPro title={<><ApiOutlined className="mr-2 text-tech-blue" />API端点</>}>
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                    💡 当前推理类型：<span className="font-bold">{currentTypeConfig.icon} {currentTypeConfig.label}</span>，
                    API端点格式已自动适配。
                </div>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">API URL</div>
                        <div className="flex-1 flex items-center gap-2">
                            <code className="flex-1 bg-gray-100 px-3 py-2 rounded font-mono text-sm text-gray-800">
                                {getApiEndpointByType(inferenceType)}
                            </code>
                            <ButtonPro type="text" icon={<CopyOutlined />} size="small">复制</ButtonPro>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">Model 参数</div>
                        <div className="flex-1">
                            <code className="bg-gray-100 px-3 py-2 rounded font-mono text-sm text-gray-800">
                                {service.name}
                            </code>
                            <span className="text-xs text-gray-400 ml-3">用于SDK的model参数</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">绑定 API Key</div>
                        <div className="flex-1 flex items-center gap-2">
                            <span className="text-sm text-gray-600">已绑定 2 个Key</span>
                            <a href="#" onClick={(e) => { e.preventDefault(); }} className="text-tech-blue text-sm hover:underline">
                                → 前往 API Key Tab 管理
                            </a>
                        </div>
                    </div>
                </div>
            </CardPro>

            {/* 端口转发配置 */}
            <CardPro title={<><CloudServerOutlined className="mr-2 text-tech-green" />端口转发配置</>}>
                <div className="mb-4 p-3 bg-orange-50 border border-orange-100 rounded-lg text-sm text-orange-700">
                    <p>⚠️ 端口配置决定网关将请求转发到Pod的哪个端口。请确保与容器内服务监听端口一致。</p>
                    <p className="mt-1 font-medium">⚠️ 请务必保证所有版本端口都一致，否则无法正常调用。</p>
                </div>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">协议类型</div>
                        <Select
                            value={serviceProtocol}
                            onChange={setServiceProtocol}
                            className="w-40"
                            options={[
                                { value: 'HTTP', label: 'HTTP' },
                                { value: 'HTTPS', label: 'HTTPS' },
                                { value: 'gRPC', label: 'gRPC' },
                            ]}
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">容器端口</div>
                        <InputNumber
                            value={containerPort}
                            onChange={(v) => setContainerPort(v || 8080)}
                            min={1}
                            max={65535}
                            className="w-40"
                        />
                        <span className="text-xs text-gray-400">Pod内服务监听的端口</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">健康检查路径</div>
                        <code className="bg-gray-100 px-3 py-2 rounded font-mono text-sm text-gray-800">
                            /health
                        </code>
                    </div>
                </div>
            </CardPro >

            {/* 调用示例 - 根据推理类型动态变化 */}
            < CardPro title={<> <SettingOutlined className="mr-2 text-tech-purple" />调用示例 ({currentTypeConfig.label})</>}>
                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-purple pl-3">Python (OpenAI SDK)</div>
                <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-200 overflow-x-auto">
                    <pre className="whitespace-pre-wrap">{codeExample.python}</pre>
                </div>

                <div className="text-sm font-medium text-gray-700 mb-3 mt-6 border-l-4 border-tech-blue pl-3">cURL</div>
                <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-200 overflow-x-auto">
                    <pre className="whitespace-pre-wrap">{codeExample.curl}</pre>
                </div>
            </CardPro >

            {/* 网关配置 */}
            < CardPro title={<> <SettingOutlined className="mr-2 text-gray-500" />网关配置</>}>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">启用网关:</span>
                        <Switch checked={service.gatewayConfig.enabled} />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">限流 (QPS):</span>
                        <InputNumber value={service.gatewayConfig.rateLimit} className="w-40" />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">超时时间 (s):</span>
                        <InputNumber value={service.gatewayConfig.timeout} className="w-40" />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">认证方式:</span>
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
            </CardPro >
        </div >
    );
};

// Mock API Key 使用数据
const mockApiKeyUsageData = [
    {
        id: 'key-1',
        name: 'prod-api-key-001',
        description: '生产环境主Key',
        status: 'active',
        createdAt: '2023-10-15',
        lastUsed: '2023-10-28 15:32:00',
        totalCalls: 158432,
        usage: {
            promptTokens: 12584320,
            completionTokens: 8432180,
            totalTokens: 21016500,
        },
        dailyUsage: [
            { date: '10-22', prompt: 580000, completion: 420000 },
            { date: '10-23', prompt: 620000, completion: 450000 },
            { date: '10-24', prompt: 590000, completion: 410000 },
            { date: '10-25', prompt: 680000, completion: 490000 },
            { date: '10-26', prompt: 710000, completion: 520000 },
            { date: '10-27', prompt: 650000, completion: 480000 },
            { date: '10-28', prompt: 430000, completion: 310000 },
        ],
    },
    {
        id: 'key-2',
        name: 'dev-api-key-002',
        description: '开发环境测试Key',
        status: 'active',
        createdAt: '2023-10-18',
        lastUsed: '2023-10-28 14:15:00',
        totalCalls: 24567,
        usage: {
            promptTokens: 1845600,
            completionTokens: 1234500,
            totalTokens: 3080100,
        },
        dailyUsage: [
            { date: '10-22', prompt: 85000, completion: 62000 },
            { date: '10-23', prompt: 92000, completion: 68000 },
            { date: '10-24', prompt: 78000, completion: 55000 },
            { date: '10-25', prompt: 110000, completion: 82000 },
            { date: '10-26', prompt: 95000, completion: 70000 },
            { date: '10-27', prompt: 88000, completion: 65000 },
            { date: '10-28', prompt: 52000, completion: 38000 },
        ],
    },
];

// API Key 管理Tab
const ApiKeyManagementPanel: React.FC<{ service: InferenceService }> = ({ service }) => {
    const [selectedKey, setSelectedKey] = useState<string>(mockApiKeyUsageData[0]?.id || '');
    const selectedKeyData = mockApiKeyUsageData.find(k => k.id === selectedKey);

    // 格式化token数量
    const formatTokens = (num: number) => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    return (
        <div className="space-y-6">
            {/* 绑定的API Key列表 */}
            <CardPro title={<><ApiOutlined className="mr-2 text-tech-blue" />已绑定的 API Key</>}>
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                    💡 以下API Key已绑定到此服务，用户使用这些Key可调用 <code className="bg-blue-100 px-1 rounded">model="{service.name}"</code>。
                    前往 <a href="/proxy" className="text-tech-blue underline font-medium">API Key管理</a> 创建或管理更多Key。
                </div>

                {/* Key列表 */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    {mockApiKeyUsageData.map(key => (
                        <div
                            key={key.id}
                            onClick={() => setSelectedKey(key.id)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedKey === key.id
                                ? 'border-tech-blue bg-blue-50 shadow-sm'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <div className="font-medium text-gray-800 flex items-center gap-2">
                                        {key.name}
                                        <Badge status={key.status === 'active' ? 'success' : 'default'} />
                                    </div>
                                    <div className="text-xs text-gray-400">{key.description}</div>
                                </div>
                                <Tag color="blue" className="text-xs">已绑定</Tag>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="bg-gray-50 rounded-lg p-2">
                                    <div className="text-xs text-gray-400">调用次数</div>
                                    <div className="font-mono font-bold text-gray-700">{key.totalCalls.toLocaleString()}</div>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-2">
                                    <div className="text-xs text-gray-400">总Token</div>
                                    <div className="font-mono font-bold text-tech-blue">{formatTokens(key.usage.totalTokens)}</div>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-2">
                                    <div className="text-xs text-gray-400">最后使用</div>
                                    <div className="font-mono text-xs text-gray-600">{key.lastUsed.split(' ')[1]}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {/* 添加绑定按钮 */}
                    <div
                        className="p-4 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-tech-blue hover:bg-blue-50 cursor-pointer transition-all flex items-center justify-center"
                        onClick={() => message.info('请前往API Key管理页面添加绑定')}
                    >
                        <div className="text-center">
                            <PlusOutlined className="text-2xl text-gray-400 mb-2" />
                            <div className="text-sm text-gray-500">绑定更多 API Key</div>
                        </div>
                    </div>
                </div>
            </CardPro>

            {/* 选中Key的详细使用统计 */}
            {selectedKeyData && (
                <CardPro title={<><DashboardOutlined className="mr-2 text-tech-green" />{selectedKeyData.name} - 使用统计</>}>
                    {/* Token使用概览 */}
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                            <div className="text-xs text-blue-600 mb-1">Prompt Tokens</div>
                            <div className="text-2xl font-bold text-blue-700 font-mono">
                                {formatTokens(selectedKeyData.usage.promptTokens)}
                            </div>
                            <div className="text-xs text-blue-500 mt-1">输入消耗</div>
                        </div>
                        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                            <div className="text-xs text-green-600 mb-1">Completion Tokens</div>
                            <div className="text-2xl font-bold text-green-700 font-mono">
                                {formatTokens(selectedKeyData.usage.completionTokens)}
                            </div>
                            <div className="text-xs text-green-500 mt-1">输出消耗</div>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                            <div className="text-xs text-purple-600 mb-1">Total Tokens</div>
                            <div className="text-2xl font-bold text-purple-700 font-mono">
                                {formatTokens(selectedKeyData.usage.totalTokens)}
                            </div>
                            <div className="text-xs text-purple-500 mt-1">总计消耗</div>
                        </div>
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
                            <div className="text-xs text-orange-600 mb-1">预估费用</div>
                            <div className="text-2xl font-bold text-orange-700 font-mono">
                                ¥{(selectedKeyData.usage.totalTokens * 0.00002).toFixed(2)}
                            </div>
                            <div className="text-xs text-orange-500 mt-1">按量计费</div>
                        </div>
                    </div>

                    {/* 详细信息表格 */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                        <div className="text-sm font-medium text-gray-700 mb-3">Usage 详情（调用记录）</div>
                        <Table
                            size="small"
                            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条记录` }}
                            dataSource={[
                                { key: '1', time: '2023-10-28 15:32:00', requestId: 'req_abc123', prompt: 1256, completion: 892, total: 2148 },
                                { key: '2', time: '2023-10-28 15:31:45', requestId: 'req_def456', prompt: 2105, completion: 1534, total: 3639 },
                                { key: '3', time: '2023-10-28 15:31:22', requestId: 'req_ghi789', prompt: 856, completion: 623, total: 1479 },
                                { key: '4', time: '2023-10-28 15:30:58', requestId: 'req_jkl012', prompt: 1892, completion: 1245, total: 3137 },
                                { key: '5', time: '2023-10-28 15:30:15', requestId: 'req_mno345', prompt: 3214, completion: 2156, total: 5370 },
                                { key: '6', time: '2023-10-28 15:29:42', requestId: 'req_pqr678', prompt: 1542, completion: 1023, total: 2565 },
                                { key: '7', time: '2023-10-28 15:29:08', requestId: 'req_stu901', prompt: 2356, completion: 1678, total: 4034 },
                                { key: '8', time: '2023-10-28 15:28:35', requestId: 'req_vwx234', prompt: 987, completion: 756, total: 1743 },
                                { key: '9', time: '2023-10-28 15:28:02', requestId: 'req_yza567', prompt: 1789, completion: 1234, total: 3023 },
                                { key: '10', time: '2023-10-28 15:27:28', requestId: 'req_bcd890', prompt: 2567, completion: 1890, total: 4457 },
                                { key: '11', time: '2023-10-28 15:26:55', requestId: 'req_efg123', prompt: 1123, completion: 845, total: 1968 },
                                { key: '12', time: '2023-10-28 15:26:22', requestId: 'req_hij456', prompt: 3456, completion: 2345, total: 5801 },
                                { key: '13', time: '2023-10-28 15:25:48', requestId: 'req_klm789', prompt: 2001, completion: 1456, total: 3457 },
                                { key: '14', time: '2023-10-28 15:25:15', requestId: 'req_nop012', prompt: 1678, completion: 1123, total: 2801 },
                                { key: '15', time: '2023-10-28 15:24:42', requestId: 'req_qrs345', prompt: 2890, completion: 2012, total: 4902 },
                            ]}
                            columns={[
                                { title: '时间', dataIndex: 'time', key: 'time', width: 160 },
                                { title: 'Request ID', dataIndex: 'requestId', key: 'requestId', width: 120, render: (v: string) => <code className="text-xs bg-gray-100 px-1 rounded">{v}</code> },
                                {
                                    title: 'prompt_tokens',
                                    dataIndex: 'prompt',
                                    key: 'prompt',
                                    render: (v: number) => <span className="font-mono text-blue-600">{v.toLocaleString()}</span>
                                },
                                {
                                    title: 'completion_tokens',
                                    dataIndex: 'completion',
                                    key: 'completion',
                                    render: (v: number) => <span className="font-mono text-green-600">{v.toLocaleString()}</span>
                                },
                                {
                                    title: 'total_tokens',
                                    dataIndex: 'total',
                                    key: 'total',
                                    render: (v: number) => <span className="font-mono font-bold text-purple-600">{v.toLocaleString()}</span>
                                },
                            ]}
                        />
                    </div>

                    {/* 每日用量趋势 */}
                    <div>
                        <div className="text-sm font-medium text-gray-700 mb-3">每日 Token 消耗趋势</div>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={selectedKeyData.dailyUsage}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatTokens(v)} />
                                    <Tooltip />
                                    <Legend />
                                    <Area
                                        type="monotone"
                                        dataKey="prompt"
                                        name="prompt_tokens"
                                        stackId="1"
                                        stroke="#3b82f6"
                                        fill="#3b82f6"
                                        fillOpacity={0.6}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="completion"
                                        name="completion_tokens"
                                        stackId="1"
                                        stroke="#22c55e"
                                        fill="#22c55e"
                                        fillOpacity={0.6}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </CardPro>
            )}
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
            children: <VersionManagementPanel service={service} onVersionClick={handleVersionClick} onCreateVersion={() => navigate(`/inference/${id}/version/new`)} />,
        },
        {
            key: 'api',
            label: <span><ApiOutlined className="mr-1" />API配置</span>,
            children: <ApiConfigPanel service={service} />,
        },
        {
            key: 'apikeys',
            label: <span><SettingOutlined className="mr-1" />API Key</span>,
            children: <ApiKeyManagementPanel service={service} />,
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
