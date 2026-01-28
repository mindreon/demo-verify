import React, { useState } from 'react';
import { Breadcrumb, Tabs, Tag, Badge, Descriptions, Progress, Card, Timeline, Tree, Empty } from 'antd';
import { Link, useParams } from 'react-router-dom';
import {
    SettingOutlined,
    FileTextOutlined,
    FolderOutlined,
    LineChartOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    FileOutlined,
    FolderOpenOutlined,
    PauseCircleOutlined,
    ReloadOutlined,
    BlockOutlined,
    AppstoreAddOutlined,
    CloudServerOutlined,
} from '@ant-design/icons';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { mockResourcePools } from '../data/mockResources';

// Mock data for job detail
const mockJobData: Record<string, {
    id: string;
    name: string;
    type: 'training' | 'finetune' | 'evaluation';
    status: 'Running' | 'Completed' | 'Failed' | 'Pending';
    group: string;
    user: string;
    createdAt: string;
    startedAt: string;
    completedAt?: string;
    duration: string;
    config: {
        baseModel: string;
        dataset: string;
        method?: string;
        image: string;
        resourcePoolId: string;
        arch: string;
        cpu: number;
        memory: number;
        gpu?: number;
        acceleratorModel?: string;
        network?: string;
        replicas: number;
        params: { key: string; value: string }[];
        env: { key: string; value: string }[];
    };
    logs: { time: string; level: 'info' | 'warning' | 'error'; message: string }[];
    outputs: { key: string; title: string; isLeaf?: boolean; children?: { key: string; title: string; isLeaf: boolean }[] }[];
    metrics: { name: string; value: string | number; trend?: 'up' | 'down' }[];
    lossData?: { epoch: number; loss: number }[];
}> = {
    '1': {
        id: '1',
        name: 'Qwen2-7b-LoRA',
        type: 'finetune',
        status: 'Running',
        group: 'NLP-Team',
        user: 'admin',
        createdAt: '2026-01-27 10:00:00',
        startedAt: '2026-01-27 10:02:15',
        duration: '3h 45m',
        config: {
            baseModel: 'Qwen2-7b',
            dataset: 'custom-sft-data',
            method: 'LoRA',
            image: 'pytorch:2.1.0-cuda12.1',
            resourcePoolId: 'pool-gpu-prod',
            arch: 'amd64',
            cpu: 32,
            memory: 128,
            gpu: 4,
            acceleratorModel: 'Tesla V100',
            network: 'eth0',
            replicas: 1,
            params: [
                { key: 'batch_size', value: '512' },
                { key: 'learning_rate', value: '7e-6' },
                { key: 'n_epochs', value: '3' },
                { key: 'lora_rank', value: '16' },
                { key: 'lora_alpha', value: '32' },
            ],
            env: [
                { key: 'WANDB_API_KEY', value: '****************' },
                { key: 'NCCL_DEBUG', value: 'INFO' },
            ]
        },
        logs: [
            { time: '10:02:15', level: 'info', message: 'Job started, initializing environment...' },
            { time: '10:02:45', level: 'info', message: 'Loading base model: Qwen2-7b' },
            { time: '10:05:30', level: 'info', message: 'Model loaded successfully, preparing dataset...' },
            { time: '10:08:00', level: 'info', message: 'Dataset loaded: 50,000 samples' },
            { time: '10:08:15', level: 'info', message: 'Starting training epoch 1/3...' },
            { time: '11:30:00', level: 'info', message: 'Epoch 1 completed. Loss: 2.345' },
            { time: '11:30:05', level: 'info', message: 'Starting training epoch 2/3...' },
            { time: '12:55:00', level: 'info', message: 'Epoch 2 completed. Loss: 1.876' },
            { time: '12:55:05', level: 'info', message: 'Starting training epoch 3/3...' },
            { time: '13:45:00', level: 'warning', message: 'GPU memory usage: 78GB/80GB' },
        ],
        outputs: [
            {
                key: 'checkpoints',
                title: 'checkpoints',
                children: [
                    { key: 'epoch-1', title: 'epoch-1.safetensors', isLeaf: true },
                    { key: 'epoch-2', title: 'epoch-2.safetensors', isLeaf: true },
                    { key: 'epoch-3', title: 'epoch-3.safetensors', isLeaf: true },
                ],
            },
            {
                key: 'logs',
                title: 'logs',
                children: [
                    { key: 'train.log', title: 'train.log', isLeaf: true },
                    { key: 'eval.log', title: 'eval.log', isLeaf: true },
                ],
            },
            { key: 'config.json', title: 'config.json', isLeaf: true },
            { key: 'adapter_config.json', title: 'adapter_config.json', isLeaf: true },
        ],
        metrics: [
            { name: '当前 Epoch', value: '3/3' },
            { name: '当前 Loss', value: 1.234, trend: 'down' },
            { name: '学习率', value: '7e-6' },
            { name: '训练样本', value: '150,000' },
            { name: 'GPU 显存', value: '78GB/80GB' },
            { name: '预计剩余', value: '45m' },
        ],
        lossData: [
            { epoch: 1, loss: 2.345 },
            { epoch: 2, loss: 1.876 },
            { epoch: 3, loss: 1.234 },
        ],
    },
};

const JobDetailPage: React.FC = () => {
    const { type, id } = useParams<{ type: string; id: string }>();
    const [activeTab, setActiveTab] = useState('config');

    // 根据类型确定返回路径和标题
    const typeConfig = {
        training: { path: '/training', label: '训练任务', title: '训练与评估' },
        finetune: { path: '/finetune', label: '微调任务', title: '微调与评估' },
        evaluation: { path: '/finetune', label: '评估任务', title: '微调与评估' },
    };
    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.training;

    // Mock: 使用固定数据
    const job = mockJobData[id || '1'] || mockJobData['1'];

    if (!job) {
        return (
            <PageContainer>
                <Empty description="任务不存在" />
            </PageContainer>
        );
    }

    const statusColors: Record<string, string> = {
        Running: 'processing',
        Completed: 'success',
        Failed: 'error',
        Pending: 'warning',
    };

    const tabItems = [
        {
            key: 'config',
            label: <span><SettingOutlined className="mr-1" />运行配置</span>,
            children: (
                <div className="space-y-6">
                    {/* Section 1: Basic Config */}
                    <CardPro
                        title={<><BlockOutlined className="mr-2 text-tech-blue" />基础配置</>}
                        className="shadow-sm"
                    >
                        <Descriptions column={2} bordered size="small" labelStyle={{ width: '150px' }}>
                            <Descriptions.Item label="基础模型">{job.config.baseModel || '-'}</Descriptions.Item>
                            <Descriptions.Item label="数据集">{job.config.dataset || '-'}</Descriptions.Item>
                            <Descriptions.Item label="训练方法">{job.config.method || '-'}</Descriptions.Item>
                            <Descriptions.Item label="基础镜像" span={2}>
                                <div className="font-mono text-sm bg-gray-50 px-2 py-1 rounded inline-block text-gray-600">
                                    {job.config.image}
                                </div>
                            </Descriptions.Item>
                        </Descriptions>
                    </CardPro>

                    {/* Section 2: Startup Config */}
                    <CardPro
                        title={<><AppstoreAddOutlined className="mr-2 text-tech-blue" />启动配置</>}
                        className="shadow-sm"
                    >
                        <div className="space-y-6">
                            {/* Parameters */}
                            <div>
                                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-blue pl-3">参数配置</div>
                                <div className="bg-white border border-gray-100 rounded-lg overflow-hidden">
                                    <div className="flex bg-gray-50 border-b border-gray-200 px-6 py-2 text-xs font-medium text-gray-500">
                                        <div className="w-1/3">参数名称</div>
                                        <div className="w-1/3">设定值</div>
                                    </div>
                                    <div className="divide-y divide-gray-100">
                                        {job.config.params.map((p, idx) => (
                                            <div key={idx} className="flex px-6 py-3 items-center hover:bg-gray-50/50 transition-colors">
                                                <div className="w-1/3 text-sm font-medium text-gray-700">{p.key}</div>
                                                <div className="w-1/3 font-mono text-sm text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 w-fit">
                                                    {p.value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Environment Variables */}
                            {job.config.env && job.config.env.length > 0 && (
                                <div>
                                    <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-green pl-3">环境变量</div>
                                    <div className="bg-white border border-gray-100 rounded-lg overflow-hidden">
                                        <div className="flex bg-gray-50 border-b border-gray-200 px-6 py-2 text-xs font-medium text-gray-500">
                                            <div className="w-1/3">变量名</div>
                                            <div className="w-1/3">值</div>
                                        </div>
                                        <div className="divide-y divide-gray-100">
                                            {job.config.env.map((e, idx) => (
                                                <div key={idx} className="flex px-6 py-3 items-center hover:bg-gray-50/50 transition-colors">
                                                    <div className="w-1/3 text-sm font-medium text-gray-700">{e.key}</div>
                                                    <div className="w-1/3 font-mono text-sm text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 w-fit">
                                                        {e.value}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Command */}
                            <div>
                                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-purple pl-3">启动命令</div>
                                <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-200 overflow-x-auto">
                                    python train.py {job.config.params.map(p => `--${p.key} ${p.value}`).join(' ')}
                                </div>
                            </div>
                        </div>
                    </CardPro>

                    {/* Section 3: Resource Config */}
                    <CardPro
                        title={<><CloudServerOutlined className="mr-2 text-tech-green" />资源配置</>}
                        className="shadow-sm"
                    >
                        <div className="space-y-4">
                            {/* Resource Pool */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">资源池</div>
                                <div className="flex-1 font-mono text-gray-800">
                                    {(() => {
                                        const pool = mockResourcePools.find(p => p.id === job.config.resourcePoolId);
                                        return pool ? <span>{pool.name} <span className="text-gray-400 text-xs">({pool.description})</span></span> : 'Unknown Pool';
                                    })()}
                                </div>
                            </div>

                            {/* Architecture */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">计算架构</div>
                                <div className="flex-1">
                                    <div className="px-3 py-2 bg-gray-100 rounded text-gray-600 font-mono text-sm border border-gray-200 inline-block">
                                        {job.config.arch === 'amd64' ? 'AMD64 (x86_64)' : 'ARM64 (aarch64)'}
                                    </div>
                                </div>
                            </div>

                            {/* CPU */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">CPU</div>
                                <div className="flex-1 font-mono text-gray-800">
                                    {job.config.cpu} Cores
                                </div>
                            </div>

                            {/* Memory */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">内存</div>
                                <div className="flex-1 font-mono text-gray-800">
                                    {job.config.memory} GiB
                                </div>
                            </div>

                            {/* Accelerator */}
                            {job.config.gpu && job.config.gpu > 0 && (
                                <>
                                    <div className="flex items-center gap-4">
                                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">加速卡型号</div>
                                        <div className="flex-1 font-mono text-gray-800">
                                            {job.config.acceleratorModel || 'Default'}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="w-32 text-right text-gray-600 font-medium shrink-0">数量</div>
                                        <div className="flex-1 font-mono text-gray-800">
                                            {job.config.gpu} Cards
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Network */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">网卡接口</div>
                                <div className="flex-1 font-mono text-gray-800">
                                    {job.config.network || 'eth0'}
                                </div>
                            </div>

                            {/* Replicas */}
                            <div className="flex items-center gap-4">
                                <div className="w-32 text-right text-gray-600 font-medium shrink-0">实例数量</div>
                                <div className="flex-1">
                                    <span className="text-tech-blue bg-blue-50 px-2 py-1 rounded font-bold">
                                        {job.config.replicas} Pods
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardPro>
                </div>
            ),
        },
        {
            key: 'logs',
            label: <span><FileTextOutlined className="mr-1" />运行日志</span>,
            children: (
                <CardPro
                    title="实时日志"
                    className="shadow-sm"
                    extra={<ButtonPro size="small" icon={<ReloadOutlined />}>刷新</ButtonPro>}
                >
                    <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm max-h-[500px] overflow-auto">
                        {job.logs.map((log, idx) => (
                            <div key={idx} className="flex gap-3 py-1 hover:bg-gray-800 px-2 rounded">
                                <span className="text-gray-500">[{log.time}]</span>
                                <span className={
                                    log.level === 'error' ? 'text-red-400' :
                                        log.level === 'warning' ? 'text-yellow-400' : 'text-green-400'
                                }>
                                    [{log.level.toUpperCase()}]
                                </span>
                                <span>{log.message}</span>
                            </div>
                        ))}
                    </div>
                </CardPro>
            ),
        },
        {
            key: 'outputs',
            label: <span><FolderOutlined className="mr-1" />输出文件</span>,
            children: (
                <CardPro title="输出目录" className="shadow-sm">
                    <div className="flex gap-6">
                        <div className="w-1/3">
                            <Tree
                                showLine
                                showIcon
                                defaultExpandAll
                                treeData={job.outputs}
                                icon={(props: any) => props.isLeaf ? <FileOutlined /> : <FolderOpenOutlined />}
                            />
                        </div>
                        <div className="flex-1 bg-gray-50 rounded-lg p-6 flex items-center justify-center text-gray-400">
                            <div className="text-center">
                                <FolderOutlined className="text-4xl mb-2" />
                                <div>选择文件查看详情</div>
                            </div>
                        </div>
                    </div>
                </CardPro>
            ),
        },
        {
            key: 'metrics',
            label: <span><LineChartOutlined className="mr-1" />指标数据</span>,
            children: (
                <div className="space-y-6">
                    {/* 关键指标卡片 */}
                    <div className="grid grid-cols-6 gap-4">
                        {job.metrics.map(m => (
                            <Card key={m.name} size="small" className="shadow-sm">
                                <div className="text-gray-500 text-xs mb-1">{m.name}</div>
                                <div className="text-xl font-bold text-gray-800 flex items-center gap-1">
                                    {m.value}
                                    {m.trend === 'down' && <span className="text-green-500 text-sm">↓</span>}
                                    {m.trend === 'up' && <span className="text-red-500 text-sm">↑</span>}
                                </div>
                            </Card>
                        ))}
                    </div>

                    {/* Loss 曲线 */}
                    {job.lossData && (
                        <CardPro title="Loss 曲线" className="shadow-sm">
                            <div className="h-64 flex items-end gap-8 px-8">
                                {job.lossData.map((d, idx) => (
                                    <div key={idx} className="flex-1 flex flex-col items-center">
                                        <div
                                            className="w-full bg-gradient-to-t from-blue-500 to-blue-300 rounded-t-lg transition-all hover:from-blue-600 hover:to-blue-400"
                                            style={{ height: `${(d.loss / 3) * 200}px` }}
                                        />
                                        <div className="mt-2 text-sm font-medium">{d.loss.toFixed(3)}</div>
                                        <div className="text-xs text-gray-400">Epoch {d.epoch}</div>
                                    </div>
                                ))}
                            </div>
                        </CardPro>
                    )}

                    {/* 训练进度 */}
                    <CardPro title="训练进度" className="shadow-sm">
                        <Timeline
                            items={[
                                { color: 'green', dot: <CheckCircleOutlined />, children: 'Epoch 1 完成 - Loss: 2.345' },
                                { color: 'green', dot: <CheckCircleOutlined />, children: 'Epoch 2 完成 - Loss: 1.876' },
                                { color: 'blue', dot: <ClockCircleOutlined className="animate-spin" />, children: 'Epoch 3 训练中 - Loss: 1.234' },
                            ]}
                        />
                    </CardPro>
                </div>
            ),
        },
    ];

    return (
        <PageContainer maxWidth="max-w-full">
            <Breadcrumb items={[
                { title: <Link to={config.path}>{config.title}</Link> },
                { title: config.label },
                { title: job.name }
            ]} className="mb-6" />

            {/* 任务头部 */}
            <CardPro className="mb-6 shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-2xl font-bold text-gray-800">{job.name}</h1>
                            <Badge status={statusColors[job.status] as any} text={job.status} />
                            <Tag color="blue">{job.group}</Tag>
                            {job.config.method && <Tag color="purple">{job.config.method}</Tag>}
                        </div>
                        <div className="text-gray-500 text-sm space-x-4">
                            <span>创建者: {job.user}</span>
                            <span>创建时间: {job.createdAt}</span>
                            <span>运行时长: {job.duration}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {job.status === 'Running' && (
                            <>
                                <ButtonPro icon={<PauseCircleOutlined />}>暂停</ButtonPro>
                                <ButtonPro danger>停止</ButtonPro>
                            </>
                        )}
                        {job.status === 'Completed' && (
                            <ButtonPro type="primary" gradient>下载模型</ButtonPro>
                        )}
                    </div>
                </div>

                {/* 进度条 */}
                {job.status === 'Running' && (
                    <div className="mt-4">
                        <Progress percent={85} status="active" strokeColor={{ from: '#1677ff', to: '#722ed1' }} />
                    </div>
                )}
            </CardPro>

            {/* 详情 Tabs */}
            <CardPro className="shadow-sm">
                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={tabItems}
                    size="large"
                />
            </CardPro>
        </PageContainer>
    );
};

export default JobDetailPage;
