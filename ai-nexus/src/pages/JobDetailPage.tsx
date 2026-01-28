import React, { useState } from 'react';
import { Breadcrumb, Tabs, Tag, Badge, Descriptions, Progress, Card, Timeline, Tree, Empty, Row, Col, Space, Radio } from 'antd';
import { Link, useParams, useLocation } from 'react-router-dom';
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
    CodeOutlined,
    CopyOutlined,
    QuestionCircleOutlined,
    PlusOutlined,
    AreaChartOutlined,
    BugOutlined,
} from '@ant-design/icons';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { mockResourcePools } from '../data/mockResources';

// Mock data for job detail
const mockJobData: Record<string, {
    id: string;
    name: string;
    type: 'training' | 'finetune' | 'evaluation' | 'development';
    status: 'Running' | 'Completed' | 'Failed' | 'Pending' | 'Mixed' | 'Stopped';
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
    instances: {
        name: string;
        role: 'Master' | 'Worker';
        ip: string;
        status: 'Running' | 'Pending' | 'Completed' | 'Failed';
        resources: { cpu: number; mem: number; gpu: number; totalCpu: number; totalMem: number; totalGpu: number };
        logs: string[];
        sshPassword?: string;
        ports?: { name: string; port: number; type: string }[];
    }[];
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
        instances: [
            {
                name: 'job-qwen2-7b-master-0',
                role: 'Master',
                ip: '10.244.1.5',
                status: 'Running',
                resources: { cpu: 8, totalCpu: 8, mem: 28, totalMem: 32, gpu: 1, totalGpu: 1 },
                sshPassword: 'H8whoFWW',
                ports: [],
                logs: [
                    "[Master] Initializing distributed environment...",
                    "[Master] Waiting for workers to connect...",
                    "[Master] All workers connected. Starting training loop.",
                    "[Master] Epoch 1: Forward pass started.",
                ]
            },
            {
                name: 'job-qwen2-7b-worker-1',
                role: 'Worker',
                ip: '10.244.2.8',
                status: 'Running',
                resources: { cpu: 7.5, totalCpu: 8, mem: 30, totalMem: 32, gpu: 1, totalGpu: 1 },
                logs: [
                    "[Worker-1] Connected to master at 10.244.1.5",
                    "[Worker-1] Received batch 0-100",
                    "[Worker-1] Computing gradients...",
                ]
            },
            {
                name: 'job-qwen2-7b-worker-2',
                role: 'Worker',
                ip: '10.244.3.12',
                status: 'Running',
                resources: { cpu: 7.2, totalCpu: 8, mem: 25, totalMem: 32, gpu: 1, totalGpu: 1 },
                logs: [
                    "[Worker-2] Connected to master at 10.244.1.5",
                    "[Worker-2] Received batch 101-200",
                    "[Worker-2] Computing gradients...",
                ]
            }
        ]
    },
    'dev-1': {
        id: 'dev-1',
        name: 'Dev-Llama3-Finetune',
        type: 'development',
        status: 'Mixed',
        group: 'NLP-Team',
        user: 'admin',
        createdAt: '2023-10-20 10:00:00',
        startedAt: '2023-10-20 10:05:00',
        duration: '2d 4h',
        config: {
            baseModel: '-',
            dataset: '-',
            image: 'pytorch:2.1.0-cuda12.1',
            resourcePoolId: 'pool-gpu-prod',
            arch: 'amd64',
            cpu: 8,
            memory: 32,
            gpu: 1,
            replicas: 1,
            params: [],
            env: []
        },
        logs: [],
        outputs: [],
        metrics: [],
        instances: [
            {
                name: 'dev-llama3-0',
                role: 'Master',
                ip: '10.244.1.10',
                status: 'Running',
                resources: { cpu: 2, totalCpu: 8, mem: 8, totalMem: 32, gpu: 0.5, totalGpu: 1 },
                logs: ["[System] Container started."],
                sshPassword: 'password123',
                ports: []
            }
        ]
    }
};

const JobDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();

    // Determine type from path
    const isDevelopment = location.pathname.startsWith('/development');
    const isTraining = location.pathname.startsWith('/training');
    const isFineTune = location.pathname.startsWith('/finetune');

    const type = isDevelopment ? 'development' : (isFineTune ? 'finetune' : 'training');

    const [activeTab, setActiveTab] = useState('instances');
    const [detailView, setDetailView] = useState('connection');
    const [selectedInstanceName, setSelectedInstanceName] = useState<string>('');

    // Mock Data Logic
    // If we're in development mode and the ID is '1' (common mock ID), map it to 'dev-1' for better demo data
    // Otherwise use the ID as is, or fallback to '1' (finetune data) if not found.
    const effectiveId = (type === 'development' && id === '1') ? 'dev-1' : (id || '1');
    const job = mockJobData[effectiveId] || mockJobData['1'];

    // Pre-select the first instance
    React.useEffect(() => {
        if (job && job.instances && job.instances.length > 0 && !selectedInstanceName) {
            setSelectedInstanceName(job.instances[0].name);
        }
    }, [job, selectedInstanceName]);

    const selectedInstance = job?.instances.find(i => i.name === selectedInstanceName);

    // 根据类型确定返回路径和标题
    const typeConfig = {
        training: { path: '/training', label: '训练任务', title: '训练与评估' },
        finetune: { path: '/finetune', label: '微调任务', title: '微调与评估' },
        evaluation: { path: '/finetune', label: '评估任务', title: '微调与评估' },
        development: { path: '/development', label: '开发环境', title: '开发环境' },
    };
    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.training;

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
        Mixed: 'processing',
        Stopped: 'default',
    };

    const tabItems = [
        {
            key: 'instances',
            label: <span><BlockOutlined className="mr-1" />实例管理</span>,
            children: (
                <Row gutter={24} className="min-h-[600px]">
                    {/* Left: Instance List */}
                    <Col xs={24} lg={6}>
                        <div className="space-y-2">
                            {job.instances.map(instance => (
                                <div
                                    key={instance.name}
                                    onClick={() => setSelectedInstanceName(instance.name)}
                                    className={`
                                        p-4 rounded-lg border cursor-pointer transition-all duration-200
                                        ${selectedInstanceName === instance.name
                                            ? 'border-tech-blue bg-blue-50 shadow-sm'
                                            : 'border-gray-200 bg-white hover:border-blue-200 hover:bg-gray-50'
                                        }
                                    `}
                                >
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <Badge status={statusColors[instance.status] as any} />
                                            <span className={`font-medium ${selectedInstanceName === instance.name ? 'text-tech-blue' : 'text-gray-800'}`}>
                                                {instance.name.split('-').slice(-2).join('-')}
                                            </span>
                                        </div>
                                        <Tag color={instance.role === 'Master' ? 'geekblue' : 'blue'} className="mr-0">{instance.role}</Tag>
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1 font-mono">{instance.ip}</div>
                                </div>
                            ))}
                        </div>
                    </Col>

                    {/* Right: Detail Panel */}
                    <Col xs={24} lg={18}>
                        {selectedInstance ? (
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col animate-fade-in">
                                {/* Panel Header & Tabs */}
                                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center shrink-0">
                                    <div className="flex items-center gap-3">
                                        <CodeOutlined className="text-lg text-gray-600" />
                                        <span className="font-bold text-gray-800">{selectedInstance.name}</span>
                                        <span className="text-xs text-gray-400 px-2 py-1 bg-gray-200 rounded font-mono">ID: {selectedInstance.ip}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Radio.Group
                                            value={detailView}
                                            onChange={e => setDetailView(e.target.value)}
                                            buttonStyle="solid"
                                            size="middle"
                                        >
                                            <Radio.Button value="connection">
                                                <Space><CloudServerOutlined />连接工具</Space>
                                            </Radio.Button>
                                            <Radio.Button value="logs">
                                                <Space><FileTextOutlined />实时日志</Space>
                                            </Radio.Button>
                                        </Radio.Group>
                                    </div>
                                </div>

                                <div className="p-6 flex-1 overflow-auto bg-gray-50/30">
                                    {detailView === 'connection' && (
                                        <div className="space-y-6 animate-fade-in">
                                            {/* Top: Development Tools (Compact) */}
                                            <div>
                                                <div className="text-sm font-medium text-gray-700 mb-3">开发工具 (Development Tools)</div>
                                                <div className="grid grid-cols-4 gap-4">
                                                    {/* Jupyter */}
                                                    <div className="border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer h-full">
                                                        <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center p-2 mb-2 transition-transform group-hover:scale-105">
                                                            <img src="/icons/jupyter.png" alt="Jupyter" className="w-full h-full object-contain" />
                                                        </div>
                                                        <ButtonPro type="primary" className="w-24 bg-blue-500 hover:bg-blue-600 border-none shadow-sm h-9 text-base">
                                                            打开
                                                        </ButtonPro>
                                                    </div>

                                                    {/* VSCode */}
                                                    <div className="border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer h-full">
                                                        <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center p-2 mb-2 transition-transform group-hover:scale-105">
                                                            <img src="/icons/vscode.png" alt="VSCode" className="w-full h-full object-contain" />
                                                        </div>
                                                        <ButtonPro type="default" className="w-24 border-gray-300 text-gray-700 hover:text-blue-600 hover:border-blue-500 h-9 text-base">
                                                            启动
                                                        </ButtonPro>
                                                    </div>

                                                    {/* TensorBoard */}
                                                    <div className="border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer h-full">
                                                        <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center p-2 mb-2 transition-transform group-hover:scale-105">
                                                            <img src="/icons/monitor.png" alt="TensorBoard" className="w-full h-full object-contain" />
                                                        </div>
                                                        <ButtonPro type="default" className="w-24 border-gray-300 text-gray-700 hover:text-blue-600 hover:border-blue-500 h-9 text-base">
                                                            启动
                                                        </ButtonPro>
                                                    </div>

                                                    {/* Debug Tool */}
                                                    <div className="border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer h-full">
                                                        <div className="w-24 h-24 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 mb-2 transition-transform group-hover:scale-105">
                                                            <BugOutlined className="text-5xl text-gray-500" />
                                                        </div>
                                                        <ButtonPro type="default" className="w-24 border-gray-300 text-gray-700 hover:text-blue-600 hover:border-blue-500 h-9 text-base">
                                                            调试
                                                        </ButtonPro>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Bottom Section: SSH & Ports (Compact) */}
                                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                                <div className="grid grid-cols-2 divide-x divide-gray-100">
                                                    {/* SSH Info */}
                                                    <div className="p-4">
                                                        <div className="text-xs font-medium text-gray-500 mb-3 flex items-center justify-between uppercase tracking-wider">
                                                            SSH Connection
                                                            <QuestionCircleOutlined className="text-gray-300 cursor-help" />
                                                        </div>
                                                        <div className="space-y-3">
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-xs text-gray-400 w-16">Command</span>
                                                                <div className="flex-1 flex items-center gap-2 bg-gray-50 px-2 py-1.5 rounded border border-gray-100">
                                                                    <code className="text-xs text-gray-700 font-mono truncate select-all">ssh root@{selectedInstance.ip} -p 22</code>
                                                                    <CopyOutlined className="text-gray-400 hover:text-blue-500 cursor-pointer text-xs ml-auto" />
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-xs text-gray-400 w-16">Password</span>
                                                                <div className="flex-1 flex items-center gap-2 bg-gray-50 px-2 py-1.5 rounded border border-gray-100">
                                                                    <span className="text-xs text-gray-700 font-mono">●●●●●●●●</span>
                                                                    <CopyOutlined className="text-gray-400 hover:text-blue-500 cursor-pointer text-xs ml-auto" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Interactive Ports */}
                                                    <div className="p-4 flex flex-col">
                                                        <div className="text-xs font-medium text-gray-500 mb-3 flex items-center justify-between uppercase tracking-wider">
                                                            Interactive Ports
                                                            <ButtonPro type="text" size="small" icon={<PlusOutlined />} className="text-blue-500 hover:bg-blue-50 h-5 text-xs">Add</ButtonPro>
                                                        </div>
                                                        <div className="flex-1 bg-gray-50 rounded border border-dashed border-gray-200 flex flex-col items-center justify-center p-2">
                                                            {(!selectedInstance.ports || selectedInstance.ports.length === 0) ? (
                                                                <span className="text-xs text-gray-400">No active ports</span>
                                                            ) : (
                                                                <div className="w-full">
                                                                    {/* Mock list if ports existed */}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {detailView === 'logs' && (
                                        <div className="h-full flex flex-col animate-fade-in">
                                            <div className="flex justify-between items-center mb-3 px-1">
                                                <div className="text-sm font-medium text-gray-700">运行日志 (Runtime Logs)</div>
                                                <Space size="small">
                                                    <ButtonPro size="small" type="text" icon={<ReloadOutlined />}>清空</ButtonPro>
                                                    <ButtonPro size="small" type="text" icon={<FileTextOutlined />}>下载完整日志</ButtonPro>
                                                </Space>
                                            </div>
                                            <div className="flex-1 bg-gray-900 rounded-lg p-6 font-mono text-xs text-gray-300 overflow-auto shadow-inner custom-scrollbar leading-relaxed">
                                                {selectedInstance.logs.map((log, i) => (
                                                    <div key={i} className="mb-1.5 hover:bg-gray-800/50 px-2 py-0.5 -mx-2 rounded transition-colors break-words">
                                                        <span className="text-gray-500 mr-4 select-none inline-block w-24">[{new Date().toLocaleTimeString()}]</span>
                                                        <span className="">{log}</span>
                                                    </div>
                                                ))}
                                                {selectedInstance.logs.length === 0 && <span className="text-gray-600 italic">No logs available for this instance.</span>}
                                                <div className="animate-pulse mt-2 text-tech-blue font-bold">_</div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <Empty description="请从左侧选择一个实例查看详情" />
                            </div>
                        )}
                    </Col>
                </Row>
            )
        },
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
            label: <span><LineChartOutlined className="mr-1" />指标数据 (Aim)</span>,
            children: (
                <div className="h-[700px] bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col shadow-sm animate-fade-in">
                    {/* Aim Header Mock */}
                    <div className="bg-[#1c2833] text-white px-4 py-3 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-3">
                            <span className="font-bold text-lg tracking-tight">Aim</span>
                            <span className="text-gray-400 text-xs px-2 py-0.5 border border-gray-600 rounded">Experiment Tracker</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-300">
                            <Space>
                                <span className="cursor-pointer hover:text-white transition-colors">Runs</span>
                                <span className="cursor-pointer hover:text-white transition-colors">Metrics</span>
                                <span className="cursor-pointer hover:text-white transition-colors">Params</span>
                                <div className="w-px h-4 bg-gray-600 mx-2"></div>
                                <ButtonPro type="primary" size="small" className="bg-blue-600 border-none text-xs">Refresh Data</ButtonPro>
                                <ButtonPro size="small" ghost className="text-xs border-gray-500 text-gray-300">Full Screen</ButtonPro>
                            </Space>
                        </div>
                    </div>

                    {/* Aim UI Embed (Using demo URL for visual verification, in prod this would be local instance) */}
                    <div className="flex-1 bg-gray-50 relative">
                        <iframe
                            src="https://play.aimstack.io/explorers/metrics?chart.focused.metric=loss&chart.focused.run_hash=5e5d32"
                            className="w-full h-full border-none"
                            title="Aim UI"
                            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                        />

                        {/* Overlay to simulate local integration context if needed, or just let the iframe show */}
                        {/* In a real app, this URL would be dynamic based on job.id, e.g. `http://aim-server:43800/runs/${job.id}` */}
                    </div>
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
