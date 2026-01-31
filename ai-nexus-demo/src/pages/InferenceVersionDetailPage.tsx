import React, { useState, useMemo } from 'react';
import { Breadcrumb, Tabs, Tag, Badge, Descriptions, Space, Radio, Select, Empty } from 'antd';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
    SettingOutlined,
    FileTextOutlined,
    BlockOutlined,
    CloudServerOutlined,
    ReloadOutlined,
    DashboardOutlined,
    RocketOutlined,
    PlayCircleOutlined,
    PauseCircleOutlined,

} from '@ant-design/icons';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { getInferenceService } from '../data/mockInference';
import type { InferenceVersion } from '../types/inferenceTypes';

// 监控面板
const MonitoringPanel: React.FC<{ version: InferenceVersion }> = ({ version }) => {
    const data = useMemo(() => {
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
    }, [version.id]);

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div className="text-sm font-medium text-gray-700">实时监控</div>
                <Space>
                    <Select defaultValue="1h" size="small" style={{ width: 100 }} options={[
                        { value: '1h', label: '最近1小时' },
                        { value: '3h', label: '最近3小时' },
                        { value: '24h', label: '最近24小时' },
                    ]} />
                    <ButtonPro size="small" type="text" icon={<ReloadOutlined />}>刷新</ButtonPro>
                </Space>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* CPU */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-gray-500">CPU使用率</span>
                        <span className="text-tech-blue font-mono font-bold">{data[data.length - 1].cpu}%</span>
                    </div>
                    <div className="h-32">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                                <Tooltip />
                                <Area type="monotone" dataKey="cpu" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Memory */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-gray-500">内存使用率</span>
                        <span className="text-yellow-500 font-mono font-bold">{data[data.length - 1].memory}%</span>
                    </div>
                    <div className="h-32">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                                <Tooltip />
                                <Line type="monotone" dataKey="memory" stroke="#eab308" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* GPU */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-gray-500">GPU利用率</span>
                        <span className="text-purple-600 font-mono font-bold">{data[data.length - 1].gpu}%</span>
                    </div>
                    <div className="h-32">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                                <Tooltip />
                                <Area type="monotone" dataKey="gpu" stroke="#9333ea" fill="#9333ea" fillOpacity={0.2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Network */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-gray-500">网络 I/O</span>
                        <div className="text-xs font-mono">
                            <span className="text-green-600">↓{data[data.length - 1].networkIn}</span>
                            <span className="text-gray-400 mx-1">/</span>
                            <span className="text-blue-500">↑{data[data.length - 1].networkOut} KB/s</span>
                        </div>
                    </div>
                    <div className="h-32">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="time" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                <Tooltip />
                                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                                <Line type="monotone" dataKey="networkIn" stroke="#16a34a" strokeWidth={1.5} dot={false} name="入站" />
                                <Line type="monotone" dataKey="networkOut" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="出站" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const InferenceVersionDetailPage: React.FC = () => {
    const { id, versionId } = useParams<{ id: string; versionId: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('instances');
    const [selectedPodName, setSelectedPodName] = useState<string>('');
    const [detailView, setDetailView] = useState<'logs' | 'monitoring'>('logs');

    // 获取服务和版本
    const service = getInferenceService(id || '');
    const version = service?.versions.find(v => v.id === versionId);

    // 初始化选中Pod
    React.useEffect(() => {
        if (version && version.pods.length > 0 && !selectedPodName) {
            setSelectedPodName(version.pods[0].name);
        }
    }, [version, selectedPodName]);

    if (!service || !version) {
        return (
            <PageContainer>
                <Empty description="版本不存在" />
            </PageContainer>
        );
    }

    const selectedPod = version.pods.find(p => p.name === selectedPodName);

    // Mock日志
    const mockLogs = [
        '[INFO] Server started on port 8080',
        '[INFO] Model loaded: ' + version.config.image,
        '[INFO] Ready to serve requests',
        '[INFO] Received inference request from 10.0.0.1',
        '[INFO] Request processed in 156ms',
        '[WARN] High memory usage detected: 78%',
        '[INFO] Received inference request from 10.0.0.2',
        '[INFO] Request processed in 142ms',
    ];

    const statusColors: Record<string, string> = {
        Running: 'success',
        Pending: 'warning',
        Error: 'error',
        Terminating: 'default',
    };

    const tabItems = [
        {
            key: 'instances',
            label: <span><BlockOutlined className="mr-1" />实例管理</span>,
            children: (
                <div className="flex flex-col gap-4 min-h-[500px]">
                    {/* Pod列表 */}
                    <div className="flex gap-4 overflow-x-auto pb-2">
                        {version.pods.map(pod => (
                            <div
                                key={pod.name}
                                onClick={() => setSelectedPodName(pod.name)}
                                className={`min-w-[220px] p-4 rounded-lg border cursor-pointer transition-all ${selectedPodName === pod.name
                                    ? 'border-tech-blue bg-blue-50 shadow-sm'
                                    : 'border-gray-200 bg-white hover:border-blue-200'
                                    }`}
                            >
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <Badge status={statusColors[pod.status] as any} />
                                        <span className={`font-medium ${selectedPodName === pod.name ? 'text-tech-blue' : 'text-gray-800'}`}>
                                            {pod.name.split('-').slice(-2).join('-')}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-xs text-gray-400 mt-2 font-mono flex items-center gap-2">
                                    <CloudServerOutlined />
                                    {pod.ip}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pod详情面板 */}
                    {selectedPod ? (
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex-1 flex flex-col">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-gray-800">{selectedPod.name}</span>
                                    <Badge status={statusColors[selectedPod.status] as any} text={selectedPod.status} />
                                </div>
                                <Radio.Group value={detailView} onChange={e => setDetailView(e.target.value)} buttonStyle="solid" size="middle">
                                    <Radio.Button value="logs">
                                        <Space><FileTextOutlined />日志</Space>
                                    </Radio.Button>
                                    <Radio.Button value="monitoring">
                                        <Space><DashboardOutlined />监控</Space>
                                    </Radio.Button>
                                </Radio.Group>
                            </div>

                            <div className="p-6 flex-1 overflow-auto bg-gray-50/30">
                                {detailView === 'logs' ? (
                                    <div className="h-full flex flex-col">
                                        <div className="flex justify-between items-center mb-3">
                                            <span className="text-sm font-medium text-gray-700">运行日志</span>
                                            <Space size="small">
                                                <ButtonPro size="small" type="text" icon={<ReloadOutlined />}>刷新</ButtonPro>
                                                <ButtonPro size="small" type="text" icon={<FileTextOutlined />}>下载</ButtonPro>
                                            </Space>
                                        </div>
                                        <div className="flex-1 bg-gray-900 rounded-lg p-4 font-mono text-xs text-gray-300 overflow-auto min-h-[calc(100vh-400px)]">
                                            {mockLogs.map((log, i) => (
                                                <div key={i} className="mb-1 hover:bg-gray-800/50 px-2 py-0.5 -mx-2 rounded">
                                                    <span className="text-gray-500 mr-3">[{new Date().toLocaleTimeString()}]</span>
                                                    {log}
                                                </div>
                                            ))}
                                            <div className="animate-pulse text-tech-blue font-bold">_</div>
                                        </div>
                                    </div>
                                ) : (
                                    <MonitoringPanel version={version} />
                                )}
                            </div>
                        </div>
                    ) : (
                        <Empty description="请选择一个Pod查看详情" />
                    )}
                </div>
            ),
        },
        {
            key: 'config',
            label: <span><SettingOutlined className="mr-1" />运行配置</span>,
            children: (
                <div className="space-y-6">
                    {/* 基础配置 */}
                    <CardPro
                        title={<><BlockOutlined className="mr-2 text-tech-blue" />基础配置</>}
                        className="shadow-sm"
                    >
                        <Descriptions column={2} bordered size="small" labelStyle={{ width: '150px' }}>
                            <Descriptions.Item label="版本名称">{version.name}</Descriptions.Item>
                            <Descriptions.Item label="版本类型">
                                <Tag color={version.type === 'main' ? 'blue' : version.type === 'canary' ? 'orange' : 'purple'}>
                                    {version.type === 'main' ? '主版本' : version.type === 'canary' ? '灰度' : 'AB测试'}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="流量权重">{version.trafficWeight}%</Descriptions.Item>
                            <Descriptions.Item label="实例数">{version.replicas}</Descriptions.Item>
                            <Descriptions.Item label="基础镜像" span={2}>
                                <div className="font-mono text-sm bg-gray-50 px-2 py-1 rounded inline-block text-gray-600">
                                    {version.config.image}
                                </div>
                            </Descriptions.Item>
                        </Descriptions>
                    </CardPro>

                    {/* 启动配置 */}
                    <CardPro
                        title={<><SettingOutlined className="mr-2 text-tech-blue" />启动配置</>}
                        className="shadow-sm"
                    >
                        <div className="space-y-6">
                            {/* 参数配置 */}
                            <div>
                                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-blue pl-3">参数配置</div>
                                <div className="bg-white border border-gray-100 rounded-lg overflow-hidden">
                                    <div className="flex bg-gray-50 border-b border-gray-200 px-6 py-2 text-xs font-medium text-gray-500">
                                        <div className="w-1/3">参数名称</div>
                                        <div className="w-1/3">设定值</div>
                                    </div>
                                    <div className="divide-y divide-gray-100">
                                        {(version.config.params.length > 0 ? version.config.params : [
                                            { key: 'max_batch_size', value: '32' },
                                            { key: 'max_tokens', value: '2048' },
                                            { key: 'temperature', value: '0.7' },
                                        ]).map((p, idx) => (
                                            <div key={idx} className="flex px-6 py-3 items-center hover:bg-gray-50/50 transition-colors">
                                                <div className="w-1/3 text-sm font-medium text-gray-700">{p.key}</div>
                                                <div className="font-mono text-sm text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 w-fit">
                                                    {p.value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* 环境变量 */}
                            <div>
                                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-green pl-3">环境变量</div>
                                <div className="bg-white border border-gray-100 rounded-lg overflow-hidden">
                                    <div className="flex bg-gray-50 border-b border-gray-200 px-6 py-2 text-xs font-medium text-gray-500">
                                        <div className="w-1/3">变量名</div>
                                        <div className="w-1/3">值</div>
                                    </div>
                                    <div className="divide-y divide-gray-100">
                                        {[
                                            { key: 'MODEL_PATH', value: '/models/' + version.config.image.split(':')[0] },
                                            { key: 'CUDA_VISIBLE_DEVICES', value: '0,1' },
                                        ].map((e, idx) => (
                                            <div key={idx} className="flex px-6 py-3 items-center hover:bg-gray-50/50 transition-colors">
                                                <div className="w-1/3 text-sm font-medium text-gray-700">{e.key}</div>
                                                <div className="font-mono text-sm text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 w-fit">
                                                    {e.value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* 启动命令 */}
                            <div>
                                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-purple pl-3">启动命令</div>
                                <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-200 overflow-x-auto max-h-24 overflow-y-auto custom-scrollbar">
                                    <code>python -m vllm.entrypoints.openai.api_server --model /models/{version.config.image.split(':')[0]} --port 8080</code>
                                </div>
                            </div>
                        </div>
                    </CardPro>

                    {/* 资源配置 */}
                    <CardPro
                        title={<><CloudServerOutlined className="mr-2 text-tech-green" />资源配置</>}
                        className="shadow-sm"
                    >
                        <div className="space-y-4">
                            {/* 资源池 */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">资源池</div>
                                <div className="flex-1 font-mono text-gray-800">
                                    {version.config.resourcePoolId} <span className="text-gray-400 text-xs">(生产GPU集群)</span>
                                </div>
                            </div>

                            {/* CPU */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">CPU</div>
                                <div className="flex-1 font-mono text-gray-800">
                                    {version.config.cpu} Cores
                                </div>
                            </div>

                            {/* Memory */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">内存</div>
                                <div className="flex-1 font-mono text-gray-800">
                                    {version.config.memory} GiB
                                </div>
                            </div>

                            {/* GPU */}
                            {version.config.gpu > 0 && (
                                <>
                                    <div className="flex items-center gap-4">
                                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">加速卡型号</div>
                                        <div className="flex-1 font-mono text-gray-800">
                                            {version.config.acceleratorModel || 'Tesla V100'}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">数量</div>
                                        <div className="flex-1 font-mono text-gray-800">
                                            {version.config.gpu} Cards
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Replicas */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">实例数量</div>
                                <div className="flex-1">
                                    <span className="text-tech-blue bg-blue-50 px-2 py-1 rounded font-bold">
                                        {version.replicas} Pods
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardPro>
                </div>
            ),
        },
    ];

    const runningPods = version.pods.filter(p => p.status === 'Running').length;

    return (
        <PageContainer maxWidth="max-w-full">
            <Breadcrumb
                items={[
                    { title: <Link to="/inference">推理服务</Link> },
                    { title: <Link to={`/inference/${id}`}>{service.name}</Link> },
                    { title: version.name },
                ]}
                className="mb-6"
            />

            {/* 头部 */}
            <CardPro className="mb-6 shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-2xl font-bold text-gray-800">{version.name}</h1>
                            <Badge status={statusColors[version.status] as any} text={version.status} />
                            <Tag color={version.type === 'main' ? 'blue' : version.type === 'canary' ? 'orange' : 'purple'}>
                                {version.type === 'main' ? '主版本' : version.type === 'canary' ? '灰度' : 'AB测试'}
                            </Tag>
                        </div>
                        <div className="text-gray-500 text-sm space-x-4">
                            <span>实例: {runningPods}/{version.replicas}</span>
                            <span>流量权重: {version.trafficWeight}%</span>
                            <span>创建时间: {version.createdAt}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <ButtonPro
                            icon={<PlayCircleOutlined />}
                            disabled={version.status === 'Running'}
                        >
                            启动
                        </ButtonPro>
                        <ButtonPro
                            icon={<PauseCircleOutlined />}
                            disabled={version.status !== 'Running'}
                        >
                            停止
                        </ButtonPro>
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
        </PageContainer>
    );
};

export default InferenceVersionDetailPage;
