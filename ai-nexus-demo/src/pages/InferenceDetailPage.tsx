import React, { useState, useMemo } from 'react';
import { Breadcrumb, Tabs, Tag, Badge, Slider, InputNumber, Select, Table, Space, Progress, Switch, Dropdown, message, Tooltip as AntTooltip, Modal } from 'antd';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
    LeftOutlined,
    ReloadOutlined,
    SettingOutlined,
    RocketOutlined,
    PlayCircleOutlined,
    PauseCircleOutlined,
    PlusOutlined,
    ApiOutlined,
    BranchesOutlined,
    CloudServerOutlined,
    FileTextOutlined,
    DashboardOutlined,
    LockOutlined,
    UnlockOutlined,
    CopyOutlined,
    DeleteOutlined,
    UnorderedListOutlined,
    DownOutlined,
    UpOutlined,
} from '@ant-design/icons';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { getInferenceService } from '../data/mockInference';
import SaveCommonConfigModal from '../components/features/SaveCommonConfigModal';
import type { InferenceService, InferenceVersion, ApiKeyUsageData } from '../types/inferenceTypes';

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
            title: '模型',
            key: 'model',
            render: (_: unknown, record: InferenceVersion) => (
                <span className="font-mono text-xs text-gray-600">{record.config.model}</span>
            ),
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

// 推理结果Tab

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
        setWeights(prevWeights => {
            const oldValue = prevWeights[versionId];

            // Calculate maximum allowed value for this version based on PREVIOUS state
            const lockedTotal = normalVersions
                .filter(v => lockedVersions.has(v.id))
                .reduce((sum, v) => sum + prevWeights[v.id], 0);

            const maxAllowed = 100 - lockedTotal;
            const constrainedNewValue = Math.max(0, Math.min(maxAllowed, newValue));
            const diff = constrainedNewValue - oldValue;

            // 获取其他未锁定版本（不包括当前调整的和已锁定的）
            const adjustableVersions = normalVersions.filter(
                v => v.id !== versionId && !lockedVersions.has(v.id)
            );
            const adjustableTotal = adjustableVersions.reduce((sum, v) => sum + prevWeights[v.id], 0);

            if (adjustableTotal === 0 && diff > 0) {
                // 没有可调整的版本或都是0，不能再增加，直接返回旧状态
                return prevWeights;
            }

            // 按比例分配差值给其他未锁定版本
            // Start with a copy of previous weights, update target version
            const newWeights: Record<string, number> = { ...prevWeights, [versionId]: constrainedNewValue };

            if (diff !== 0 && adjustableVersions.length > 0) {
                let remainingDiff = -diff;
                adjustableVersions.forEach((v, idx) => {
                    const proportion = adjustableTotal > 0 ? prevWeights[v.id] / adjustableTotal : 1 / adjustableVersions.length;
                    let adjustment = Math.round(remainingDiff * proportion);

                    // 最后一个版本承担剩余
                    if (idx === adjustableVersions.length - 1) {
                        // 当前已分配的（新值 [constrainedNewValue] + 已处理的可调整版本）
                        const currentAllocated = newWeights[versionId] +
                            adjustableVersions.slice(0, idx).reduce((sum, av) => sum + newWeights[av.id], 0);

                        adjustment = 100 - lockedTotal - currentAllocated - prevWeights[v.id];
                        adjustment = Math.max(-prevWeights[v.id], adjustment); // 不能减到负数
                    }

                    newWeights[v.id] = Math.max(0, Math.min(100, prevWeights[v.id] + adjustment));
                });
            }

            // 确保总和为100 (Final safety check)
            const finalTotal = Object.values(newWeights).reduce((sum, w) => sum + w, 0);
            if (finalTotal !== 100 && adjustableVersions.length > 0) {
                const lastVersion = adjustableVersions[adjustableVersions.length - 1];
                newWeights[lastVersion.id] += (100 - finalTotal);
                newWeights[lastVersion.id] = Math.max(0, newWeights[lastVersion.id]);
            }

            return newWeights;
        });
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
            <CardPro title={<><CloudServerOutlined className="mr-2 text-tech-purple" />AB测试配置 (独立流量)</>}>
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
        '[2023-10-28 14:29:45] INFO - 🚀 Starting Inference Service v2.4.0',
        '[2023-10-28 14:29:45] INFO - Environment: NVIDIA_VISIBLE_DEVICES=0',
        '[2023-10-28 14:29:46] INFO - Checking CUDA compatibility...',
        '[2023-10-28 14:29:46] INFO - ✅ CUDA 11.8 detected. GPU: NVIDIA A100-SXM4-40GB',
        '[2023-10-28 14:29:47] INFO - Initializing Python 3.9 runtime environment',
        '[2023-10-28 14:29:48] INFO - Loading configuration from /etc/inference/config.yaml',
        '[2023-10-28 14:29:48] INFO - Model config: { "model_id": "llama-2-7b-chat", "precision": "fp16", "max_tokens": 4096 }',
        '[2023-10-28 14:29:50] INFO - 📦 Downloading model weights refs/main/pytorch_model.bin...',
        '[2023-10-28 14:29:52] INFO - Download progress: 15% (2.1GB/13.5GB)',
        '[2023-10-28 14:29:55] INFO - Download progress: 45% (6.3GB/13.5GB)',
        '[2023-10-28 14:29:58] INFO - Download progress: 85% (11.5GB/13.5GB)',
        '[2023-10-28 14:30:00] INFO - ✅ Model weights loaded successfully (Time: 12.4s)',
        '[2023-10-28 14:30:01] INFO - Initializing TensorRT engine...',
        '[2023-10-28 14:30:03] INFO - Engine build complete. Memory usage: 14.2GB / 40GB',
        '[2023-10-28 14:30:03] INFO - Starting API Server on 0.0.0.0:8080',
        '[2023-10-28 14:30:04] INFO - Registering health check endpoints... OK',
        '[2023-10-28 14:30:04] INFO - Registering metrics endpoints... OK',
        '[2023-10-28 14:30:05] INFO - ✨ Service is READY. Listening for requests.',
        '[2023-10-28 14:30:15] INFO - [GET] /health/live 200 OK - 2ms',
        '[2023-10-28 14:30:25] INFO - [GET] /health/ready 200 OK - 1ms',
        '[2023-10-28 14:31:05] INFO - [POST] /v1/chat/completions - RequestID: req_a1b2c3d4',
        '[2023-10-28 14:31:06] INFO - Tokenizing input (128 tokens)...',
        '[2023-10-28 14:31:06] INFO - Exploring KV-cache optimization...',
        '[2023-10-28 14:31:07] INFO - Generation complete: 450 tokens generated in 1.2s (375 tokens/s)',
        '[2023-10-28 14:31:07] INFO - Request req_a1b2c3d4 processed in 1240ms',
        '[2023-10-28 14:32:10] INFO - [POST] /v1/chat/completions - RequestID: req_e5f6g7h8',
        '[2023-10-28 14:32:10] WARN - ⚠️ High active memory usage detected (85%), triggering garbage collection...',
        '[2023-10-28 14:32:11] INFO - Garbage collection reclaimed 2.1GB',
        '[2023-10-28 14:32:12] INFO - Generation complete: 120 tokens generated in 0.4s',
        '[2023-10-28 14:32:12] INFO - Request req_e5f6g7h8 processed in 450ms',
        '[2023-10-28 14:33:00] INFO - Autoscaler: Scaling check - load normal',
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

            <div className="bg-gray-900 rounded-lg p-6 font-mono text-xs text-gray-300 h-[calc(100vh-280px)] overflow-auto">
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

// 默认API后缀生成
const getDefaultApiSuffix = (type: string) => {
    switch (type) {
        case 'llm': return '/v1/chat/completions';
        case 'text': return '/v1/completions'; // 文本生成
        case 'image-gen': return '/v1/images/generations';
        case 'image-classification': return '/v1/images/classify'; // 图像分类
        case 'vision': return '/v1/images/analyze';
        case 'audio': return '/v1/audio/transcriptions';
        case 'embedding': return '/v1/embeddings';
        default: return '/v1/inference';
    }
};

// 调用示例Tab
const CallExamplePanel: React.FC<{
    service: InferenceService;
    inferenceType: string;
    apiSuffix: string;
    modelParameter: string;
}> = ({ service: _service, inferenceType, apiSuffix, modelParameter }) => {
    const baseUrl = 'http://inference.ai-nexus.com';
    const fullUrl = `${baseUrl}${apiSuffix}`;

    const getCodeExampleByType = (type: string) => {
        switch (type) {
            case 'llm':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${fullUrl}"
)

# Chat Completion
response = client.chat.completions.create(
    model="${modelParameter}",
    messages=[
        {"role": "user", "content": "你好，请介绍一下你自己"}
    ]
)

print(response.choices[0].message.content)
# Usage: response.usage.prompt_tokens, response.usage.completion_tokens`,
                    curl: `curl ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${modelParameter}",
    "messages": [{"role": "user", "content": "你好"}]
  }'`
                };
            case 'text':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${fullUrl}"
)

# Text Completion
response = client.completions.create(
    model="${modelParameter}",
    prompt="Once upon a time",
    max_tokens=50
)

print(response.choices[0].text)
# Usage: response.usage.prompt_tokens, response.usage.completion_tokens`,
                    curl: `curl ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${modelParameter}",
    "prompt": "Once upon a time",
    "max_tokens": 50
  }'`
                };
            case 'image-gen':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${fullUrl}"
)

response = client.images.generate(
    model="${modelParameter}",
    prompt="一只可爱的猫咪坐在花园里",
    n=1,           # 生成数量
    size="1024x1024"
)

print(response.data[0].url)
# 计量：生成次数、图片数量`,
                    curl: `curl ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${modelParameter}",
    "prompt": "一只可爱的猫咪坐在花园里",
    "n": 1,
    "size": "1024x1024"
  }'`
                };
            case 'image-classification':
                return {
                    python: `import requests

url = "${fullUrl}"
headers = { "Authorization": "Bearer sk-your-api-key" }

# 上传图片进行分类
files = {'file': open('cat.jpg', 'rb')}
data = {'model': '${modelParameter}'}

response = requests.post(url, headers=headers, files=files, data=data)

# 解析分类结果
results = response.json()
for item in results['labels']:
    print(f"{item['class']}: {item['confidence']}")`,
                    curl: `curl -X POST ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -F "file=@cat.jpg" \\
  -F "model=${modelParameter}"`
                };
            case 'vision':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${fullUrl}"
)

response = client.chat.completions.create(
    model="${modelParameter}",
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
                    curl: `curl ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${modelParameter}",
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
    base_url="${fullUrl}"
)

# 语音转文字
audio_file = open("speech.mp3", "rb")
response = client.audio.transcriptions.create(
    model="${modelParameter}",
    file=audio_file
)

print(response.text)
# 计量：音频时长（秒）`,
                    curl: `curl ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -F file="@speech.mp3" \\
  -F model="${modelParameter}"`
                };
            case 'embedding':
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${fullUrl}"
)

response = client.embeddings.create(
    model="${modelParameter}",
    input="要转换为向量的文本"
)

print(response.data[0].embedding)
# 计量：token数、向量数`,
                    curl: `curl ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${modelParameter}",
    "input": "要转换为向量的文本"
  }'`
                };
            case 'object-detection':
                return {
                    python: `import requests
import json

url = "${fullUrl}"
headers = {
  "Authorization": "Bearer sk-your-api-key"
}

# 上传图片进行检测
files = {'file': open('image.jpg', 'rb')}
data = {'model': '${modelParameter}', 'threshold': 0.5}

response = requests.post(url, headers=headers, files=files, data=data)

# 解析检测结果 (Bounding Boxes)
results = response.json()
for obj in results['objects']:
    print(f"{obj['label']}: {obj['confidence']} at {obj['box']}")`,
                    curl: `curl -X POST ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -F "file=@image.jpg" \\
  -F "model=${modelParameter}" \\
  -F "threshold=0.5"`
                };
            default:
                return {
                    python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${fullUrl}"
)

response = client.chat.completions.create(
    model="${modelParameter}",
    messages=[
        {"role": "user", "content": "你好，请介绍一下你自己"}
    ]
)

print(response.choices[0].message.content)
# Usage: response.usage.prompt_tokens, response.usage.completion_tokens`,
                    curl: `curl ${fullUrl} \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${modelParameter}",
    "messages": [{"role": "user", "content": "你好"}]
  }'`
                };
        }
    };

    const codeExample = getCodeExampleByType(inferenceType);
    // 推理类型配置(用于显示Label)
    const inferenceTypeConfig = {
        'llm': { label: 'LLM（大语言模型）' },
        'text': { label: '文本生成' },
        'image-gen': { label: '图像生成' },
        'image-classification': { label: '图像分类' },
        'vision': { label: '视觉/图像识别' },
        'object-detection': { label: '目标检测' },
        'audio': { label: '语音识别/合成' },
        'embedding': { label: 'Embedding 向量化' },
        'custom': { label: '自定义' },
    };
    const currentTypeLabel = inferenceTypeConfig[inferenceType as keyof typeof inferenceTypeConfig]?.label || '自定义';

    return (
        <CardPro title={<> <SettingOutlined className="mr-2 text-tech-purple" />调用示例 ({currentTypeLabel})</>}>
            <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-purple pl-3">Python (OpenAI SDK)</div>
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-200 overflow-x-auto">
                <pre className="whitespace-pre-wrap">{codeExample.python}</pre>
            </div>

            <div className="text-sm font-medium text-gray-700 mb-3 mt-6 border-l-4 border-tech-blue pl-3">cURL</div>
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-200 overflow-x-auto">
                <pre className="whitespace-pre-wrap">{codeExample.curl}</pre>
            </div>
        </CardPro >
    );
};
const ApiConfigPanel: React.FC<{
    service: InferenceService;
    inferenceType: string;
    setInferenceType: (type: string) => void;
    apiSuffix: string;
    setApiSuffix: (suffix: string) => void;
    modelParameter: string;
    setModelParameter: (name: string) => void;
    onViewExample: () => void;
    onManageApiKey: () => void;
    internalModel: string;
    setInternalModel: (name: string) => void;
}> = ({ service, inferenceType, setInferenceType, apiSuffix, setApiSuffix, modelParameter, setModelParameter, onViewExample, onManageApiKey, internalModel, setInternalModel }) => {
    const [containerPort, setContainerPort] = useState(8080);
    const [serviceProtocol, setServiceProtocol] = useState('HTTP');
    // 独立的编辑模式状态
    const [editingApi, setEditingApi] = useState(false);
    const [isModelModalOpen, setIsModelModalOpen] = useState(false);

    const supportedModels = [
        { id: 'gpt-4o', object: 'model', created: 1686935002, owned_by: 'openai' },
        { id: 'gpt-3.5-turbo', object: 'model', created: 1677610602, owned_by: 'openai' },
        { id: 'llama-2-70b-chat', object: 'model', created: 1690000000, owned_by: 'meta' },
        { id: 'qwen-7b-chat', object: 'model', created: 1698000000, owned_by: 'alibaba' },
    ];

    const modelColumns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            render: (text: string) => <span className="font-mono text-tech-blue">{text}</span>,
        },
        {
            title: 'Object',
            dataIndex: 'object',
            key: 'object',
        },
        {
            title: 'Owned By',
            dataIndex: 'owned_by',
            key: 'owned_by',
        },
    ];
    const [editingPort, setEditingPort] = useState(false);
    const [editingGateway, setEditingGateway] = useState(false);
    const [editingResultConfig, setEditingResultConfig] = useState(false);
    const baseUrl = 'http://inference.ai-nexus.com';

    // 推理类型配置
    const inferenceTypeConfig = {
        'llm': { icon: '🤖', label: 'LLM', metrics: 'Token' },
        'text': { icon: '📝', label: '文本', metrics: 'Token' }, // Added
        'image-gen': { icon: '🎨', label: '绘图', metrics: '生成数' },
        'image-classification': { icon: '🏷️', label: '分类', metrics: '图片数' }, // Added
        'vision': { icon: '👁️', label: '视觉', metrics: '图片数' },
        'object-detection': { icon: '🔍', label: '检测', metrics: '次数' },
        'audio': { icon: '🎵', label: '语音', metrics: '时长' },
        'embedding': { icon: '📊', label: '向量', metrics: 'Token' },
        'custom': { icon: '⚙️', label: '自定义', metrics: '自定义' },
    };

    const currentTypeConfig = inferenceTypeConfig[inferenceType as keyof typeof inferenceTypeConfig] || inferenceTypeConfig.custom;

    // 生成Select选项
    const inferenceTypeOptions = Object.entries(inferenceTypeConfig).map(([key, config]) => ({
        value: key,
        label: (
            <span className="flex items-center gap-2">
                <span>{config.icon}</span>
                <span>{config.label}</span>
                <span className="text-gray-400 text-xs ml-2">({config.metrics})</span>
            </span>
        ),
    }));

    return (
        <div className="space-y-6">
            {/* 基础配置 (合并了推理类型和API配置) */}
            <CardPro title={
                <div className="flex items-center justify-between w-full">
                    <span><ApiOutlined className="mr-2 text-tech-blue" />基础配置</span>
                </div>
            }>
                <div className="space-y-6">
                    {/* 推理类型 */}
                    <div className="flex items-center gap-4">
                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">推理类型</div>
                        <div className="flex-1 flex items-center gap-3">
                            <Select
                                value={inferenceType}
                                onChange={setInferenceType}
                                options={inferenceTypeOptions}
                                className="w-64"
                                size="middle"
                                disabled={!editingApi}
                            />
                            <span className="text-xs text-gray-400">计量指标：{currentTypeConfig.metrics}</span>
                        </div>
                    </div>

                    <div className="border-t border-gray-100"></div>

                    {/* API配置字段 */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">API URL</div>
                            <div className="flex items-center max-w-lg">
                                <div className="flex-shrink-0 bg-gray-100 border border-r-0 border-gray-300 px-3 py-1.5 rounded-l text-gray-500 text-sm font-mono select-none h-[32px] leading-[20px]">
                                    {baseUrl}
                                </div>
                                <input
                                    type="text"
                                    value={apiSuffix}
                                    onChange={(e) => setApiSuffix(e.target.value)}
                                    disabled={!editingApi}
                                    className={`w-48 border border-gray-300 rounded-r px-3 py-1.5 text-sm font-mono focus:outline-none focus:border-tech-blue h-[32px] transition-colors ${!editingApi ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white'}`}
                                />
                                <ButtonPro type="text" icon={<CopyOutlined />} size="small" className="ml-2">复制</ButtonPro>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">Model 参数</div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 max-w-md">
                                    <input
                                        type="text"
                                        value={modelParameter}
                                        onChange={(e) => setModelParameter(e.target.value)}
                                        disabled={!editingApi}
                                        className={`flex-1 border border-gray-300 rounded px-3 py-1.5 text-sm font-mono focus:outline-none focus:border-tech-blue h-[32px] transition-colors ${!editingApi ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white'}`}
                                    />
                                    <a onClick={(e) => { e.preventDefault(); onViewExample(); }} className="text-tech-blue text-sm hover:underline cursor-pointer shrink-0">
                                        → 前往 查看调用示例
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="w-32 text-right text-gray-600 font-medium shrink-0 pt-1.5">实际模型ID</div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 max-w-md">
                                    <input
                                        type="text"
                                        value={internalModel}
                                        onChange={(e) => setInternalModel(e.target.value)}
                                        disabled={!editingApi}
                                        placeholder="e.g. gpt-4o"
                                        className={`flex-1 border border-gray-300 rounded px-3 py-1.5 text-sm font-mono focus:outline-none focus:border-tech-blue h-[32px] transition-colors ${!editingApi ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white'}`}
                                    />
                                    <AntTooltip title="调用openai协议的模型列表接口获取">
                                        <a key="view-models" onClick={(e) => { e.preventDefault(); setIsModelModalOpen(true); }} className="text-tech-blue text-sm hover:underline cursor-pointer shrink-0 ml-2 flex items-center">
                                            <UnorderedListOutlined className="mr-1" /> 查看支持的模型
                                        </a>
                                    </AntTooltip>
                                </div>
                                <div className="mt-1 text-xs text-gray-500 flex items-start gap-1">
                                    <span className="shrink-0 mt-0.5">💡</span>
                                    <span>
                                        支持动态切换：SDK调用时可使用 <code className="bg-gray-100 px-1 rounded text-gray-700">{modelParameter || 'Model参数'}/target-model</code> 格式 (如 <code className="bg-gray-100 px-1 rounded text-gray-700">{modelParameter || 'Llama2-Chat-Prod'}/gpt-5o</code>) 直接指定后端模型。
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">绑定 API Key</div>
                            <div className="flex-1 flex items-center gap-2">
                                <span className="text-sm text-gray-600">已绑定 2 个Key</span>
                                <a href="#" onClick={(e) => { e.preventDefault(); onManageApiKey(); }} className="text-tech-blue text-sm hover:underline">
                                    → 去绑定 API Key
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 底部左下角锁图标 */}
                <div className="flex justify-start mt-4">
                    <AntTooltip title={!editingApi ? "点击解锁编辑" : "点击锁定并保存"}>
                        <ButtonPro
                            type="text"
                            icon={!editingApi ? <LockOutlined style={{ fontSize: '18px' }} /> : <UnlockOutlined style={{ fontSize: '18px' }} />}
                            onClick={() => {
                                if (editingApi) {
                                    setEditingApi(false);
                                    message.success('基础配置已保存');
                                } else {
                                    setEditingApi(true);
                                }
                            }}
                            className={!editingApi ? "text-gray-400 hover:text-tech-blue" : "text-green-600 hover:text-green-700"}
                        />
                    </AntTooltip>
                </div>
            </CardPro>

            <Modal
                title="支持的模型列表"
                open={isModelModalOpen}
                onCancel={() => setIsModelModalOpen(false)}
                footer={null}
                width={700}
            >
                <div className="mb-4 text-gray-500 text-sm">
                    以下数据模拟自 OpenAI 协议的 <code className="bg-gray-100 px-1 rounded">/v1/models</code> 接口响应。
                </div>
                <Table
                    dataSource={supportedModels}
                    columns={modelColumns}
                    pagination={false}
                    size="small"
                    rowKey="id"
                />
            </Modal>

            {/* 端口转发配置 */}
            <CardPro title={
                <div className="flex items-center justify-between w-full">
                    <span><CloudServerOutlined className="mr-2 text-tech-green" />端口转发配置</span>
                </div>
            }>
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
                            disabled={!editingPort}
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
                            disabled={!editingPort}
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

                {/* 底部左下角锁图标 */}
                <div className="flex justify-start mt-4">
                    <AntTooltip title={!editingPort ? "点击解锁编辑" : "点击锁定并保存"}>
                        <ButtonPro
                            type="text"
                            icon={!editingPort ? <LockOutlined style={{ fontSize: '18px' }} /> : <UnlockOutlined style={{ fontSize: '18px' }} />}
                            onClick={() => {
                                if (editingPort) {
                                    setEditingPort(false);
                                    message.success('端口配置已保存');
                                } else {
                                    setEditingPort(true);
                                }
                            }}
                            className={!editingPort ? "text-gray-400 hover:text-tech-blue" : "text-green-600 hover:text-green-700"}
                        />
                    </AntTooltip>
                </div>
            </CardPro>

            {/* 推理结果配置 */}
            <CardPro title={
                <div className="flex items-center justify-between w-full">
                    <span><SettingOutlined className="mr-2 text-gray-500" />推理结果配置</span>
                </div>
            }>
                <div className="flex items-center gap-4">
                    <span className="text-gray-600 w-32 text-right">保存推理结果:</span>
                    <Switch defaultChecked={true} disabled={!editingResultConfig} />
                    <span className="text-gray-400 text-xs">开启后，系统将自动持久化保存每一次推理的输入和输出结果，用于后续分析。</span>
                </div>

                {/* 底部左下角锁图标 */}
                <div className="flex justify-start mt-4">
                    <AntTooltip title={!editingResultConfig ? "点击解锁编辑" : "点击锁定并保存"}>
                        <ButtonPro
                            type="text"
                            icon={!editingResultConfig ? <LockOutlined style={{ fontSize: '18px' }} /> : <UnlockOutlined style={{ fontSize: '18px' }} />}
                            onClick={() => {
                                if (editingResultConfig) {
                                    setEditingResultConfig(false);
                                    message.success('推理结果配置已保存');
                                } else {
                                    setEditingResultConfig(true);
                                }
                            }}
                            className={!editingResultConfig ? "text-gray-400 hover:text-tech-blue" : "text-green-600 hover:text-green-700"}
                        />
                    </AntTooltip>
                </div>
            </CardPro>

            {/* 网关配置 */}
            <CardPro title={
                <div className="flex items-center justify-between w-full">
                    <span><SettingOutlined className="mr-2 text-gray-500" />网关配置</span>
                </div>
            }>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">启用网关:</span>
                        <Switch checked={service.gatewayConfig.enabled} disabled={!editingGateway} />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">限流 (QPS):</span>
                        <InputNumber value={service.gatewayConfig.rateLimit} className="w-40" disabled={!editingGateway} />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">超时时间 (s):</span>
                        <InputNumber value={service.gatewayConfig.timeout} className="w-40" disabled={!editingGateway} />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 w-32 text-right">认证方式:</span>
                        <Select
                            value={service.gatewayConfig.authType}
                            className="w-40"
                            disabled={!editingGateway}
                            options={[
                                { value: 'none', label: '无认证' },
                                { value: 'apiKey', label: 'API Key' },
                                { value: 'oauth', label: 'OAuth' },
                            ]}
                        />
                    </div>
                </div>

                {/* 底部左下角锁图标 */}
                <div className="flex justify-start mt-4">
                    <AntTooltip title={!editingGateway ? "点击解锁编辑" : "点击锁定并保存"}>
                        <ButtonPro
                            type="text"
                            icon={!editingGateway ? <LockOutlined style={{ fontSize: '18px' }} /> : <UnlockOutlined style={{ fontSize: '18px' }} />}
                            onClick={() => {
                                if (editingGateway) {
                                    setEditingGateway(false);
                                    message.success('网关配置已保存');
                                } else {
                                    setEditingGateway(true);
                                }
                            }}
                            className={!editingGateway ? "text-gray-400 hover:text-tech-blue" : "text-green-600 hover:text-green-700"}
                        />
                    </AntTooltip>
                </div>
            </CardPro>
        </div>

    );
};

// 根据类型获取 Mock API Key 使用数据
const getMockApiKeyUsageData = (type: string): ApiKeyUsageData[] => {
    // 增加更多Mock数据以测试折叠功能
    const moreMockData = [
        {
            id: 'key-3',
            name: 'test-api-key-003',
            description: '自动化测试专用Key',
            status: 'active' as const,
            createdAt: '2023-10-20',
            lastUsed: '2023-10-28 10:00:00',
            totalCalls: 5432,
        },
        {
            id: 'key-4',
            name: 'staging-api-key-004',
            description: '预发环境Key',
            status: 'active' as const,
            createdAt: '2023-10-25',
            lastUsed: '2023-10-28 12:30:00',
            totalCalls: 1234,
        },
        {
            id: 'key-5',
            name: 'client-mob-001',
            description: '移动端App Key',
            status: 'active' as const,
            createdAt: '2023-09-15',
            lastUsed: '2023-10-28 15:00:00',
            totalCalls: 89012,
        },
        {
            id: 'key-6',
            name: 'partner-x-001',
            description: '合作伙伴X集成',
            status: 'active' as const,
            createdAt: '2023-08-10',
            lastUsed: '2023-10-27 09:15:00',
            totalCalls: 4567,
        }
    ];

    const baseData = [
        {
            id: 'key-1',
            name: 'prod-api-key-001',
            description: '生产环境主Key',
            status: 'active' as const,
            createdAt: '2023-10-15',
            lastUsed: '2023-10-28 15:32:00',
            totalCalls: 158432,
        },
        {
            id: 'key-2',
            name: 'dev-api-key-002',
            description: '开发环境测试Key',
            status: 'active' as const,
            createdAt: '2023-10-18',
            lastUsed: '2023-10-28 14:15:00',
            totalCalls: 24567,
        },
        ...moreMockData
    ];

    if (type === 'image-gen') {
        return baseData.map(k => ({
            ...k,
            usage: {
                images: Math.floor(k.totalCalls * 1.2), // 假设平均每次1.2张
                totalGenerated: k.totalCalls,
            },
            dailyUsage: [
                { date: '10-22', images: 4500 },
                { date: '10-23', images: 5200 },
                { date: '10-24', images: 4800 },
                { date: '10-25', images: 6100 },
                { date: '10-26', images: 5800 },
                { date: '10-27', images: 5500 },
                { date: '10-28', images: 3200 },
            ],
            recentCalls: [
                { key: '1', time: '15:32:00', requestId: 'req_img1', size: '1024x1024', n: 1, cost: 0.04 },
                { key: '2', time: '15:31:45', requestId: 'req_img2', size: '512x512', n: 2, cost: 0.06 },
                { key: '3', time: '15:31:22', requestId: 'req_img3', size: '1024x1024', n: 1, cost: 0.04 },
                { key: '4', time: '15:30:58', requestId: 'req_img4', size: '1024x1024', n: 4, cost: 0.16 },
                { key: '5', time: '15:30:15', requestId: 'req_img5', size: '256x256', n: 1, cost: 0.02 },
            ],
            metrics: {
                main: { label: 'Images Generated', value: Math.floor(k.totalCalls * 1.2).toLocaleString(), unit: '张', color: 'purple' },
                sub1: { label: 'Total Requests', value: k.totalCalls.toLocaleString(), unit: '次', color: 'blue' },
                sub2: { label: 'Avg Size', value: '1024x1024', unit: '', color: 'green' },
                cost: { label: '预估费用', value: '¥' + (k.totalCalls * 0.04).toFixed(2), unit: '', color: 'orange' }
            }
        }));
    } else if (type === 'audio') {
        return baseData.map(k => ({
            ...k,
            usage: { audioSeconds: k.totalCalls * 15 }, // 假设平均15秒
            dailyUsage: [
                { date: '10-22', seconds: 45000 },
                { date: '10-23', seconds: 52000 },
                { date: '10-24', seconds: 48000 },
                { date: '10-25', seconds: 61000 },
                { date: '10-26', seconds: 58000 },
                { date: '10-27', seconds: 55000 },
                { date: '10-28', seconds: 32000 },
            ],
            recentCalls: [
                { key: '1', time: '15:32:00', requestId: 'req_aud1', duration: '12s', format: 'mp3', cost: 0.01 },
                { key: '2', time: '15:31:45', requestId: 'req_aud2', duration: '45s', format: 'wav', cost: 0.04 },
                { key: '3', time: '15:31:22', requestId: 'req_aud3', duration: '5s', format: 'mp3', cost: 0.005 },
                { key: '4', time: '15:30:58', requestId: 'req_aud4', duration: '120s', format: 'm4a', cost: 0.1 },
                { key: '5', time: '15:30:15', requestId: 'req_aud5', duration: '8s', format: 'mp3', cost: 0.008 },
            ],
            metrics: {
                main: { label: 'Audio Duration', value: (k.totalCalls * 15 / 60).toFixed(1), unit: '分', color: 'orange' },
                sub1: { label: 'Total Requests', value: k.totalCalls.toLocaleString(), unit: '次', color: 'blue' },
                sub2: { label: 'Avg Duration', value: '15s', unit: '', color: 'green' },
                cost: { label: '预估费用', value: '¥' + (k.totalCalls * 0.01).toFixed(2), unit: '', color: 'orange' }
            }
        }));
    } else if (type === 'vision') {
        return baseData.map(k => ({
            ...k,
            usage: { imagesProcessed: k.totalCalls },
            dailyUsage: [
                { date: '10-22', images: 4500 },
                { date: '10-23', images: 5200 },
                { date: '10-24', images: 4800 },
                { date: '10-25', images: 6100 },
                { date: '10-26', images: 5800 },
                { date: '10-27', images: 5500 },
                { date: '10-28', images: 3200 },
            ],
            recentCalls: [
                { key: '1', time: '15:32:00', requestId: 'req_vis1', count: 1, resolution: '1080p', cost: 0.02 },
                { key: '2', time: '15:31:45', requestId: 'req_vis2', count: 3, resolution: '720p', cost: 0.06 },
                { key: '3', time: '15:31:22', requestId: 'req_vis3', count: 1, resolution: '4k', cost: 0.05 },
                { key: '4', time: '15:30:58', requestId: 'req_vis4', count: 2, resolution: '1080p', cost: 0.04 },
                { key: '5', time: '15:30:15', requestId: 'req_vis5', count: 1, resolution: '1080p', cost: 0.02 },
            ],
            metrics: {
                main: { label: 'Images Processed', value: k.totalCalls.toLocaleString(), unit: '张', color: 'green' },
                sub1: { label: 'Total Requests', value: k.totalCalls.toLocaleString(), unit: '次', color: 'blue' },
                sub2: { label: 'Avg Resolution', value: '1080p', unit: '', color: 'purple' },
                cost: { label: '预估费用', value: '¥' + (k.totalCalls * 0.02).toFixed(2), unit: '', color: 'orange' }
            }
        }));
    } else if (type === 'object-detection') {
        return baseData.map(k => ({
            ...k,
            usage: { totalCalls: k.totalCalls },
            dailyUsage: [
                { date: '10-22', calls: 4500 },
                { date: '10-23', calls: 5200 },
                { date: '10-24', calls: 4800 },
                { date: '10-25', calls: 6100 },
                { date: '10-26', calls: 5800 },
                { date: '10-27', calls: 5500 },
                { date: '10-28', calls: 3200 },
            ],
            recentCalls: [
                { key: '1', time: '15:32:00', requestId: 'req_obj1', objectsDetected: 5, confidence: '0.92', cost: 0.01 },
                { key: '2', time: '15:31:45', requestId: 'req_obj2', objectsDetected: 12, confidence: '0.88', cost: 0.01 },
                { key: '3', time: '15:31:22', requestId: 'req_obj3', objectsDetected: 3, confidence: '0.95', cost: 0.01 },
                { key: '4', time: '15:30:58', requestId: 'req_obj4', objectsDetected: 8, confidence: '0.85', cost: 0.01 },
                { key: '5', time: '15:30:15', requestId: 'req_obj5', objectsDetected: 0, confidence: '-', cost: 0.01 },
            ],
            metrics: {
                main: { label: 'Inference Calls', value: k.totalCalls.toLocaleString(), unit: '次', color: 'blue' },
                sub1: { label: 'Obj Detected Avg', value: '6.2', unit: '个/图', color: 'purple' },
                sub2: { label: 'Avg Latency', value: '120ms', unit: '', color: 'green' },
                cost: { label: '预估费用', value: '¥' + (k.totalCalls * 0.01).toFixed(2), unit: '', color: 'orange' }
            }
        }));
    }

    // Default LLM and others
    return baseData.map(k => ({
        ...k,
        usage: {
            promptTokens: k.totalCalls * 80,
            completionTokens: k.totalCalls * 50,
            totalTokens: k.totalCalls * 130,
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
        recentCalls: [
            { key: '1', time: '15:32:00', requestId: 'req_abc123', prompt: 1256, completion: 892, total: 2148, cost: 0.04 },
            { key: '2', time: '15:31:45', requestId: 'req_def456', prompt: 2105, completion: 1534, total: 3639, cost: 0.07 },
            { key: '3', time: '15:31:22', requestId: 'req_ghi789', prompt: 856, completion: 623, total: 1479, cost: 0.03 },
            { key: '4', time: '15:30:58', requestId: 'req_jkl012', prompt: 1892, completion: 1245, total: 3137, cost: 0.06 },
            { key: '5', time: '15:30:15', requestId: 'req_mno345', prompt: 3214, completion: 2156, total: 5370, cost: 0.11 },
        ],
        metrics: {
            main: { label: 'Total Tokens', value: ((k.totalCalls * 130) / 1000000).toFixed(2) + 'M', unit: 'Tokens', color: 'purple' },
            sub1: { label: 'Prompt Tokens', value: ((k.totalCalls * 80) / 1000000).toFixed(2) + 'M', unit: '', color: 'blue' },
            sub2: { label: 'Completion Tokens', value: ((k.totalCalls * 50) / 1000000).toFixed(2) + 'M', unit: '', color: 'green' },
            cost: { label: '预估费用', value: '¥' + ((k.totalCalls * 130) * 0.00002).toFixed(2), unit: '', color: 'orange' }
        }
    }));
};

// API Key 管理Tab
const ApiKeyManagementPanel: React.FC<{ service: InferenceService; inferenceType: string }> = ({ service: _service, inferenceType }) => {
    const mockData = getMockApiKeyUsageData(inferenceType);
    const [selectedKey, setSelectedKey] = useState<string>(mockData[0]?.id || '');
    const [isExpanded, setIsExpanded] = useState(false);
    const selectedKeyData = mockData.find(k => k.id === selectedKey);

    // 默认显示数量
    const DEFAULT_SHOW_COUNT = 4;
    const visibleData = isExpanded ? mockData : mockData.slice(0, DEFAULT_SHOW_COUNT);
    const hasMore = mockData.length > DEFAULT_SHOW_COUNT;


    // 动态生成列
    const getColumns = () => {
        const commonCols = [
            { title: '时间', dataIndex: 'time', key: 'time', width: 100 },
            { title: 'Request ID', dataIndex: 'requestId', key: 'requestId', width: 120, render: (v: string) => <code className="text-xs bg-gray-100 px-1 rounded">{v}</code> },
        ];

        if (inferenceType === 'image-gen') {
            return [...commonCols,
            { title: 'Size', dataIndex: 'size', key: 'size' },
            { title: 'Count (n)', dataIndex: 'n', key: 'n' },
            { title: 'Cost', dataIndex: 'cost', key: 'cost', render: (v: number) => `¥${v}` },
            ];
        } else if (inferenceType === 'audio') {
            return [...commonCols,
            { title: 'Duration', dataIndex: 'duration', key: 'duration' },
            { title: 'Format', dataIndex: 'format', key: 'format' },
            { title: 'Cost', dataIndex: 'cost', key: 'cost', render: (v: number) => `¥${v}` },
            ];
        } else if (inferenceType === 'vision') {
            return [...commonCols,
            { title: 'Images', dataIndex: 'count', key: 'count' },
            { title: 'Resolution', dataIndex: 'resolution', key: 'resolution' },
            { title: 'Cost', dataIndex: 'cost', key: 'cost', render: (v: number) => `¥${v}` },
            ];
        } else if (inferenceType === 'object-detection') {
            return [...commonCols,
            { title: 'Objects Detected', dataIndex: 'objectsDetected', key: 'objectsDetected', render: (v: number) => <span className="font-bold">{v}</span> },
            { title: 'Max Confidence', dataIndex: 'confidence', key: 'confidence', render: (v: string) => <span className={`text-${parseFloat(v) > 0.9 ? 'green' : 'orange'}-600`}>{v}</span> },
            { title: 'Cost', dataIndex: 'cost', key: 'cost', render: (v: number) => `¥${v}` },
            ];
        } else {
            // LLM & Embedding
            return [...commonCols,
            { title: 'prompt_tokens', dataIndex: 'prompt', key: 'prompt', render: (v: number) => <span className="font-mono text-blue-600">{v?.toLocaleString() || 0}</span> },
            { title: 'completion_tokens', dataIndex: 'completion', key: 'completion', render: (v: number) => <span className="font-mono text-green-600">{v?.toLocaleString() || '-'}</span> },
            { title: 'total_tokens', dataIndex: 'total', key: 'total', render: (v: number) => <span className="font-mono font-bold text-purple-600">{v?.toLocaleString()} || 0</span> },
            ];
        }
    };

    return (
        <div className="space-y-6">
            {/* 绑定的API Key列表 */}
            <CardPro title={<><ApiOutlined className="mr-2 text-tech-blue" />已绑定的 API Key ({inferenceType})</>}>
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                    💡 以下API Key已绑定到此服务。当前推理类型为 <strong>{inferenceType}</strong>，统计指标已自动适配。
                    前往 <a href="/proxy" className="text-tech-blue underline font-medium">API Key管理</a> 创建或管理更多Key。
                </div>

                {/* Key列表 */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    {visibleData.map(key => (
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
                                    <div className="text-xs text-gray-400">{key.metrics.main.label}</div>
                                    <div className={`font-mono font-bold text-${key.metrics.main.color}-600`}>{key.metrics.main.value}</div>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-2">
                                    <div className="text-xs text-gray-400">最后使用</div>
                                    <div className="font-mono text-xs text-gray-600">{key.lastUsed.split(' ')[1]}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {/* 添加绑定按钮 - 总是显示在列表最后 */}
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

                {/* 展开/收起按钮 */}
                {hasMore && (
                    <div className="flex justify-center -mt-2 mb-4">
                        <ButtonPro
                            type="text"
                            size="small"
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-gray-500 hover:text-tech-blue"
                            icon={isExpanded ? <UpOutlined /> : <DownOutlined />}
                        >
                            {isExpanded ? '收起列表' : `查看更多 (${mockData.length})`}
                        </ButtonPro>
                    </div>
                )}
            </CardPro>

            {/* 选中Key的详细使用统计 */}
            {
                selectedKeyData && (
                    <CardPro title={<><DashboardOutlined className="mr-2 text-tech-green" />{selectedKeyData.name} - 使用统计</>}>
                        {/* 指标卡片 - 动态 */}
                        <div className="grid grid-cols-4 gap-4 mb-6">
                            <div className={`bg-gradient-to-br from-${selectedKeyData.metrics.main.color}-50 to-${selectedKeyData.metrics.main.color}-100 rounded-xl p-4 border border-${selectedKeyData.metrics.main.color}-200`}>
                                <div className={`text-xs text-${selectedKeyData.metrics.main.color}-600 mb-1`}>{selectedKeyData.metrics.main.label}</div>
                                <div className={`text-2xl font-bold text-${selectedKeyData.metrics.main.color}-700 font-mono`}>
                                    {selectedKeyData.metrics.main.value}
                                </div>
                                <div className={`text-xs text-${selectedKeyData.metrics.main.color}-500 mt-1`}>{selectedKeyData.metrics.main.unit}</div>
                            </div>
                            <div className={`bg-gradient-to-br from-${selectedKeyData.metrics.sub1.color}-50 to-${selectedKeyData.metrics.sub1.color}-100 rounded-xl p-4 border border-${selectedKeyData.metrics.sub1.color}-200`}>
                                <div className={`text-xs text-${selectedKeyData.metrics.sub1.color}-600 mb-1`}>{selectedKeyData.metrics.sub1.label}</div>
                                <div className={`text-2xl font-bold text-${selectedKeyData.metrics.sub1.color}-700 font-mono`}>
                                    {selectedKeyData.metrics.sub1.value}
                                </div>
                                <div className={`text-xs text-${selectedKeyData.metrics.sub1.color}-500 mt-1`}>{selectedKeyData.metrics.sub1.unit}</div>
                            </div>
                            <div className={`bg-gradient-to-br from-${selectedKeyData.metrics.sub2.color}-50 to-${selectedKeyData.metrics.sub2.color}-100 rounded-xl p-4 border border-${selectedKeyData.metrics.sub2.color}-200`}>
                                <div className={`text-xs text-${selectedKeyData.metrics.sub2.color}-600 mb-1`}>{selectedKeyData.metrics.sub2.label}</div>
                                <div className={`text-2xl font-bold text-${selectedKeyData.metrics.sub2.color}-700 font-mono`}>
                                    {selectedKeyData.metrics.sub2.value}
                                </div>
                                <div className={`text-xs text-${selectedKeyData.metrics.sub2.color}-500 mt-1`}>{selectedKeyData.metrics.sub2.unit}</div>
                            </div>
                            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
                                <div className="text-xs text-orange-600 mb-1">预估费用</div>
                                <div className="text-2xl font-bold text-orange-700 font-mono">
                                    {selectedKeyData.metrics.cost.value}
                                </div>
                                <div className="text-xs text-orange-500 mt-1">按量计费</div>
                            </div>
                        </div>

                        {/* 详细信息表格 - 动态列 */}
                        <div className="bg-gray-50 rounded-lg p-4 mb-6">
                            <div className="text-sm font-medium text-gray-700 mb-3">Usage 详情（最近调用）</div>
                            <Table
                                size="small"
                                pagination={{ pageSize: 5 }}
                                dataSource={selectedKeyData.recentCalls}
                                columns={getColumns() as any}
                                rowKey="requestId"
                            />
                        </div>

                        {/* 每日用量趋势 - 动态图表 */}
                        <div>
                            <div className="text-sm font-medium text-gray-700 mb-3">每日用量趋势</div>
                            <div className="h-48">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={selectedKeyData.dailyUsage}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Legend />
                                        {inferenceType === 'llm' || inferenceType === 'embedding' ? (
                                            <>
                                                <Area type="monotone" dataKey="prompt" name="Prompt" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                                                <Area type="monotone" dataKey="completion" name="Completion" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} />
                                            </>
                                        ) : inferenceType === 'image-gen' || inferenceType === 'vision' ? (
                                            <Area type="monotone" dataKey="images" name="Images" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                                        ) : (
                                            <Area type="monotone" dataKey="seconds" name="Seconds" stroke="#ffc658" fill="#ffc658" fillOpacity={0.6} />
                                        )}
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </CardPro>
                )
            }
        </div >
    );
};

// 主页面组件
const InferenceDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('versions');
    // 推理类型状态提升到父组件
    const [inferenceType, setInferenceType] = useState<string>('llm');
    const [isSaveCommonModalOpen, setIsSaveCommonModalOpen] = useState(false);
    const [apiSuffix, setApiSuffix] = useState<string>('/v1/chat/completions');
    const [modelParameter, setModelParameter] = useState<string>('');
    const [internalModel, setInternalModel] = useState<string>('gpt-4o');

    const service = getInferenceService(id || '');

    // 初始化ModelParameter
    React.useEffect(() => {
        if (service && !modelParameter) {
            setModelParameter(service.name);
        }
    }, [service]);

    const handleSetInferenceType = (type: string) => {
        setInferenceType(type);
        setApiSuffix(getDefaultApiSuffix(type));
    };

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
            label: <span><ApiOutlined className="mr-1" />推理设置</span>,
            children: <ApiConfigPanel
                service={service}
                inferenceType={inferenceType}
                setInferenceType={handleSetInferenceType}
                apiSuffix={apiSuffix}
                setApiSuffix={setApiSuffix}
                modelParameter={modelParameter}
                setModelParameter={setModelParameter}
                onViewExample={() => setActiveTab('example')}
                onManageApiKey={() => setActiveTab('apikeys')}
                internalModel={internalModel}
                setInternalModel={setInternalModel}
            />,
        },
        {
            key: 'apikeys',
            label: <span><SettingOutlined className="mr-1" />API Key</span>,
            children: <ApiKeyManagementPanel service={service} inferenceType={inferenceType} />,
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
            key: 'example',
            label: <span><ApiOutlined className="mr-1" />调用示例</span>,
            children: <CallExamplePanel
                service={service}
                inferenceType={inferenceType}
                apiSuffix={apiSuffix}
                modelParameter={modelParameter}
            />,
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
                            <Tag color="purple">
                                {inferenceType ? (
                                    {
                                        'llm': 'LLM',
                                        'text': '文本生成',
                                        'image-gen': '图像生成',
                                        'image-classification': '图像分类',
                                        'vision': '视觉',
                                        'object-detection': '目标检测',
                                        'audio': '语音',
                                        'embedding': 'Embedding',
                                        'custom': '自定义',
                                    }[inferenceType] || inferenceType
                                ) : '暂未设置'}
                            </Tag>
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
                            推理
                        </ButtonPro>

                    </div>
                </div>
            </CardPro>

            {/* Tabs */}
            <CardPro className="shadow-sm">
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} size="large" />
            </CardPro>
            {/* Save Common Config Modal */}
            <SaveCommonConfigModal
                open={isSaveCommonModalOpen}
                onClose={() => setIsSaveCommonModalOpen(false)}
                config={{
                    // Cast to any to bypass strict type check for mixed data structures
                    name: service.name,
                    image: service.versions?.[0]?.image || '',
                } as any}
                defaultCategory="inference"
            />
        </PageContainer>
    );
};

export default InferenceDetailPage;
