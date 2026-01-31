import React, { useState, useMemo } from 'react';
import { Breadcrumb, Tabs, Tag, Badge, Descriptions, Progress, Tree, Empty, Row, Col, Space, Radio, Select, Table, message } from 'antd';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import {
    SettingOutlined,
    FileTextOutlined,
    FolderOutlined,
    LineChartOutlined,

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

    BugOutlined,
    DashboardOutlined, // Added Dashboard icon
} from '@ant-design/icons';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { mockResourcePools } from '../data/mockResources';


// Mock data for job detail
const mockJobData: Record<string, {
    id: string;
    name: string;
    type: 'training' | 'finetune' | 'evaluation' | 'development' | 'compression' | 'deployment' | 'conversion';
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
    subTasks?: SubTask[];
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
        subTasks: [
            {
                id: 'sub-1',
                name: 'Job-Evaluation-01',
                type: 'evaluation',
                status: 'Completed',
                createdAt: '2026-01-27 15:00:00',
                inputData: 'epoch-3.safetensors'
            },
            {
                id: 'sub-2',
                name: 'Model-Compression-01',
                type: 'compression',
                status: 'Running',
                createdAt: '2026-01-28 09:30:00',
                inputData: 'epoch-3.safetensors'
            },
            {
                id: 'sub-3',
                name: 'Model-Deployment-Prod',
                type: 'deployment',
                status: 'Pending',
                createdAt: '2026-01-28 10:00:00',
                inputData: 'compressed-model.bin'
            },
            {
                id: 'sub-4',
                name: 'Format-Conversion-ONNX',
                type: 'conversion',
                status: 'Completed',
                createdAt: '2026-01-27 18:00:00',
                inputData: 'epoch-2.safetensors'
            }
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
    },
    'sub-1': {
        id: 'sub-1',
        name: 'Job-Evaluation-01',
        type: 'evaluation',
        status: 'Completed',
        group: 'NLP-Team',
        user: 'admin',
        createdAt: '2026-01-27 15:00:00',
        startedAt: '2026-01-27 15:02:00',
        duration: '15m 30s',
        config: {
            baseModel: 'Qwen2-7b-LoRA',
            dataset: 'eval-set-v1',
            method: 'MMLU',
            image: 'python:3.9',
            resourcePoolId: 'pool-cpu',
            arch: 'amd64',
            cpu: 4,
            memory: 16,
            gpu: 0,
            replicas: 1,
            params: [{ key: 'metrics', value: 'accuracy' }],
            env: []
        },
        logs: [],
        outputs: [
            { key: 'eval_results.json', title: 'eval_results.json', isLeaf: true },
        ],
        metrics: [
            { name: 'Accuracy', value: '85.4%' },
            { name: 'F1 Score', value: '0.82' },
        ],
        instances: [
            {
                name: 'eval-worker-0',
                role: 'Master',
                ip: '10.244.5.2',
                status: 'Completed',
                resources: { cpu: 2, totalCpu: 4, mem: 4, totalMem: 16, gpu: 0, totalGpu: 0 },
                logs: ["[System] Evaluation completed successfully."],
                ports: []
            }
        ]
    },
    'sub-2': {
        id: 'sub-2',
        name: 'Model-Compression-01',
        type: 'compression' as const,
        status: 'Running',
        group: 'NLP-Team',
        user: 'admin',
        createdAt: '2026-01-28 09:30:00',
        startedAt: '2026-01-28 09:32:00',
        duration: '2h 30m',
        config: {
            baseModel: 'Qwen2-7b-LoRA',
            dataset: '-',
            method: 'INT8 Quantization',
            image: 'pytorch:2.1.0-cuda12.1',
            resourcePoolId: 'pool-gpu-prod',
            arch: 'amd64',
            cpu: 8,
            memory: 32,
            gpu: 1,
            replicas: 1,
            params: [{ key: 'quantization_type', value: 'INT8' }],
            env: []
        },
        logs: [{ time: '09:32:00', level: 'info', message: 'Starting model compression...' }],
        outputs: [],
        metrics: [{ name: 'Compression Ratio', value: '4x' }],
        instances: [{ name: 'compress-worker-0', role: 'Master', ip: '10.244.6.1', status: 'Running', resources: { cpu: 4, totalCpu: 8, mem: 16, totalMem: 32, gpu: 1, totalGpu: 1 }, logs: [], ports: [] }]
    },
    'sub-3': {
        id: 'sub-3',
        name: 'Model-Deployment-Prod',
        type: 'deployment' as const,
        status: 'Pending',
        group: 'NLP-Team',
        user: 'admin',
        createdAt: '2026-01-28 10:00:00',
        startedAt: '-',
        duration: '-',
        config: {
            baseModel: 'Qwen2-7b-LoRA-Compressed',
            dataset: '-',
            method: 'vLLM',
            image: 'vllm:0.3.0',
            resourcePoolId: 'pool-gpu-prod',
            arch: 'amd64',
            cpu: 16,
            memory: 64,
            gpu: 2,
            replicas: 2,
            params: [{ key: 'max_batch_size', value: '32' }],
            env: []
        },
        logs: [],
        outputs: [],
        metrics: [],
        instances: []
    },
    'sub-4': {
        id: 'sub-4',
        name: 'Format-Conversion-ONNX',
        type: 'conversion' as const,
        status: 'Completed',
        group: 'NLP-Team',
        user: 'admin',
        createdAt: '2026-01-27 18:00:00',
        startedAt: '2026-01-27 18:01:00',
        duration: '5m 20s',
        config: {
            baseModel: 'Qwen2-7b-LoRA',
            dataset: '-',
            method: 'ONNX Export',
            image: 'pytorch:2.1.0',
            resourcePoolId: 'pool-cpu',
            arch: 'amd64',
            cpu: 4,
            memory: 16,
            gpu: 0,
            replicas: 1,
            params: [{ key: 'opset_version', value: '17' }],
            env: []
        },
        logs: [{ time: '18:01:00', level: 'info', message: 'ONNX export completed.' }],
        outputs: [{ key: 'model.onnx', title: 'model.onnx', isLeaf: true }],
        metrics: [{ name: 'Model Size', value: '14.2 GB' }],
        instances: [{ name: 'convert-worker-0', role: 'Master', ip: '10.244.7.1', status: 'Completed', resources: { cpu: 2, totalCpu: 4, mem: 8, totalMem: 16, gpu: 0, totalGpu: 0 }, logs: [], ports: [] }]
    }
};


const MonitoringPanel = ({ instance }: { instance: any }) => {
    // Generate mock data for the charts
    const data = useMemo(() => {
        const now = Date.now();
        return Array.from({ length: 20 }, (_, i) => {
            const time = new Date(now - (20 - i) * 60000);
            return {
                time: `${time.getHours()}:${time.getMinutes().toString().padStart(2, '0')}`,
                cpu: Math.floor(Math.random() * 30) + 20, // 20-50%
                memory: Math.floor(Math.random() * 20) + 40, // 40-60%
                gpu: Math.floor(Math.random() * 40) + 50, // 50-90%
                networkIn: Math.floor(Math.random() * 500), // 0-500 KB/s
                networkOut: Math.floor(Math.random() * 300), // 0-300 KB/s
            };
        });
    }, [instance]);

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white/90 p-2 border border-gray-200 rounded shadow-sm text-xs">
                    <p className="font-bold text-gray-700 mb-1">{label}</p>
                    {payload.map((entry: any, index: number) => (
                        <p key={index} style={{ color: entry.color }}>
                            {entry.name}: {entry.value}
                            {entry.name.includes('CPU') || entry.name.includes('GPU') || entry.name.includes('Memory') ? '%' : ' KB/s'}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="h-full overflow-y-auto pr-2 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <div className="text-sm font-medium text-gray-700">实时监控 (Instance Metrics)</div>
                <Space>
                    <Select defaultValue="1h" size="small" style={{ width: 100 }} options={[
                        { value: '1h', label: 'Last 1 Hour' },
                        { value: '3h', label: 'Last 3 Hours' },
                        { value: '24h', label: 'Last 24 Hours' },
                    ]} />
                    <ButtonPro size="small" type="text" icon={<ReloadOutlined />}>刷新</ButtonPro>
                </Space>
            </div>

            <Row gutter={[16, 16]}>
                {/* CPU Usage */}
                <Col span={12}>
                    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-semibold text-gray-600 uppercase">CPU Usage</span>
                            <span className="text-tech-blue font-mono font-bold">{data[data.length - 1].cpu}%</span>
                        </div>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} unit="%" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" name="CPU Usage" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Col>

                {/* Memory Usage */}
                <Col span={12}>
                    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-semibold text-gray-600 uppercase">Memory Usage</span>
                            <span className="text-yellow-500 font-mono font-bold">{data[data.length - 1].memory}%</span>
                        </div>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} unit="%" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Line type="monotone" dataKey="memory" stroke="#eab308" strokeWidth={2} dot={false} name="Memory" />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Col>

                {/* GPU Usage */}
                <Col span={12}>
                    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-semibold text-gray-600 uppercase">GPU Util</span>
                            <div className="flex items-center gap-2">
                                <Tag className="mr-0 font-mono text-[10px]" color="purple">Tesla V100</Tag>
                                <span className="text-purple-600 font-mono font-bold">{data[data.length - 1].gpu}%</span>
                            </div>
                        </div>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient id="colorGpu" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#9333ea" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} unit="%" />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area type="monotone" dataKey="gpu" stroke="#9333ea" strokeWidth={2} fillOpacity={1} fill="url(#colorGpu)" name="GPU Util" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Col>

                {/* Network I/O */}
                <Col span={12}>
                    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-semibold text-gray-600 uppercase">Network I/O</span>
                            <div className="flex items-center gap-2 text-[10px] font-mono">
                                <span className="text-green-600">↓ {data[data.length - 1].networkIn} KB/s</span>
                                <span className="text-blue-500">↑ {data[data.length - 1].networkOut} KB/s</span>
                            </div>
                        </div>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                                    <Line type="monotone" dataKey="networkIn" stroke="#16a34a" strokeWidth={1.5} dot={false} name="Net In" />
                                    <Line type="monotone" dataKey="networkOut" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="Net Out" />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Col>
            </Row>
        </div>
    );
};




// Mock SubTask Interface
interface SubTask {
    id: string;
    name: string;
    type: string;
    status: 'Pending' | 'Running' | 'Completed' | 'Failed';
    createdAt: string;
    inputData: string;
}

const SubTaskPanel = ({ job }: { job: any }) => {
    const navigate = useNavigate();
    const [subTasks, setSubTasks] = useState<SubTask[]>(job.subTasks || []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTaskName, setNewTaskName] = useState('');
    const [newTaskType, setNewTaskType] = useState('evaluation');

    // Default input data from job outputs (mock logic: pick first checkpoint or output)
    const defaultInput = job.outputs?.find((o: any) => o.key === 'checkpoints')?.children?.[0]?.title || 'default-output';
    const [inputData, setInputData] = useState(defaultInput);

    const handleCreate = () => {
        const newTask: SubTask = {
            id: `sub-${Date.now()}`,
            name: newTaskName || `${newTaskType}-task`,
            type: newTaskType,
            status: 'Pending',
            createdAt: new Date().toLocaleString(),
            inputData: inputData
        };
        setSubTasks([newTask, ...subTasks]);
        setIsModalOpen(false);
        setNewTaskName('');
    };

    const taskTypes = [
        { label: '评估任务 (Evaluation)', value: 'evaluation' },
        { label: '模型压缩 (Compression)', value: 'compression' },
        { label: '模型部署 (Deployment)', value: 'deployment' },
        { label: '格式转换 (Conversion)', value: 'conversion' },
    ];

    return (
        <div className="min-h-[600px] flex flex-col gap-6 animate-fade-in">
            <CardPro>
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">子任务管理</h3>
                        <p className="text-gray-500 text-sm mt-1">基于当前任务的输出结果创建后续任务 (如评估、压缩、部署等)</p>
                    </div>
                    <ButtonPro type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
                        新建子任务
                    </ButtonPro>
                </div>

                {subTasks.length === 0 ? (
                    <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={<span className="text-gray-400">暂无子任务，点击右上角创建</span>}
                    />
                ) : (
                    <Table
                        dataSource={subTasks}
                        rowKey="id"
                        pagination={false}
                        size="middle"
                        columns={[
                            {
                                title: '任务名称',
                                dataIndex: 'name',
                                key: 'name',
                                render: (text: string, record: SubTask) => (
                                    <a onClick={() => navigate(`/${record.type}/${record.id}`)} className="font-medium text-tech-blue hover:underline cursor-pointer">
                                        {text}
                                    </a>
                                ),
                            },
                            {
                                title: '类型',
                                dataIndex: 'type',
                                key: 'type',
                                render: (type: string) => {
                                    const match = taskTypes.find(t => t.value === type);
                                    return <Tag>{match ? match.label.split(' ')[0] : type}</Tag>;
                                },
                            },
                            {
                                title: '状态',
                                dataIndex: 'status',
                                key: 'status',
                                render: (status: string) => <Badge status={status === 'Running' ? 'processing' : (status === 'Completed' ? 'success' : 'default')} text={status} />,
                            },
                            {
                                title: '创建时间',
                                dataIndex: 'createdAt',
                                key: 'createdAt',
                            },
                            {
                                title: '输入数据',
                                dataIndex: 'inputData',
                                key: 'inputData',
                                render: (text: string) => <span className="font-mono text-xs text-gray-500">{text}</span>,
                            },
                            {
                                title: '操作',
                                key: 'action',
                                render: (_: unknown, record: SubTask) => (
                                    <ButtonPro size="small" type="text" danger disabled={record.status === 'Running'}>
                                        删除
                                    </ButtonPro>
                                ),
                            },
                        ]}
                    />
                )}
            </CardPro>

            {/* Create Modal Mock (using absolute div for simplicity instead of full Antd Modal to avoid context issues in preview if any) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-xl shadow-2xl w-[500px] overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <span className="font-bold text-gray-800">新建子任务</span>
                            <ButtonPro type="text" size="small" icon={<BlockOutlined className="rotate-45" />} onClick={() => setIsModalOpen(false)} />
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">任务类型</label>
                                <Select
                                    className="w-full"
                                    value={newTaskType}
                                    onChange={setNewTaskType}
                                    options={taskTypes}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">任务名称</label>
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-blue-500 focus:outline-none transition-colors"
                                    placeholder="请输入任务名称"
                                    value={newTaskName}
                                    onChange={e => setNewTaskName(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">输入数据 (源自当前任务)</label>
                                <div className="flex gap-2">
                                    <Select
                                        className="flex-1"
                                        value={inputData}
                                        onChange={setInputData}
                                        options={[
                                            { label: 'Checkpoints (epoch-3.safetensors)', value: 'epoch-3.safetensors' },
                                            { label: 'Checkpoints (epoch-2.safetensors)', value: 'epoch-2.safetensors' },
                                            { label: 'Output Config', value: 'config.json' },
                                        ]}
                                    />
                                </div>
                                <p className="text-xs text-gray-400 mt-1">系统已自动关联当前任务的输出目录</p>
                            </div>

                        </div>
                        <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-100">
                            <ButtonPro onClick={() => setIsModalOpen(false)}>取消</ButtonPro>
                            <ButtonPro type="primary" onClick={handleCreate}>立即创建</ButtonPro>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


const JobDetailPage: React.FC = () => {


    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();

    // Determine type from path
    const isDevelopment = location.pathname.startsWith('/development');

    const isFineTune = location.pathname.startsWith('/finetune');
    const isEvaluation = location.pathname.startsWith('/evaluation');
    const isCompression = location.pathname.startsWith('/compression');

    const type = isDevelopment ? 'development' :
        (isFineTune ? 'finetune' :
            (isEvaluation ? 'evaluation' :
                (isCompression ? 'compression' : 'training')));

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
        evaluation: { path: '/evaluation', label: '评估任务', title: '微调与评估' },
        development: { path: '/development', label: '开发环境', title: '开发环境' },
        compression: { path: '/compression', label: '模型压缩', title: '模型压缩' },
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
                <div className="flex flex-col gap-4 min-h-[600px]">
                    {/* Top: Instance List (Horizontal) */}
                    <div className="w-full overflow-x-auto pb-2">
                        <div className="flex gap-4">
                            {job.instances.map(instance => (
                                <div
                                    key={instance.name}
                                    onClick={() => setSelectedInstanceName(instance.name)}
                                    className={`
                                        min-w-[240px] p-4 rounded-lg border cursor-pointer transition-all duration-200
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
                                    <div className="text-xs text-gray-400 mt-2 font-mono flex items-center gap-2">
                                        <CloudServerOutlined />
                                        {instance.ip}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bottom: Detail Panel */}
                    <div className="flex-1">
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
                                            <Radio.Button value="monitoring">
                                                <Space><DashboardOutlined />监控指标</Space>
                                            </Radio.Button>
                                        </Radio.Group>
                                    </div>
                                </div>

                                <div className="p-6 flex-1 overflow-auto bg-gray-50/30">
                                    {detailView === 'connection' && (
                                        <div className="space-y-6 animate-fade-in">
                                            {/* Top: Development Tools (Compact) */}
                                            <div>
                                                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-blue pl-3">开发工具</div>
                                                <div className="flex flex-wrap gap-4">
                                                    {/* Jupyter */}
                                                    <div className="border border-gray-200 rounded-lg p-3 w-40 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer">
                                                        <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center p-1 transition-transform group-hover:scale-105">
                                                            <img src="/icons/jupyter.png" alt="Jupyter" className="w-full h-full object-contain" />
                                                        </div>
                                                        <ButtonPro type="primary" size="small" className="w-full bg-blue-500 hover:bg-blue-600 border-none shadow-sm text-xs h-7">
                                                            打开
                                                        </ButtonPro>
                                                    </div>

                                                    {/* VSCode */}
                                                    <div className="border border-gray-200 rounded-lg p-3 w-40 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer">
                                                        <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center p-1 transition-transform group-hover:scale-105">
                                                            <img src="/icons/vscode.png" alt="VSCode" className="w-full h-full object-contain" />
                                                        </div>
                                                        <ButtonPro type="default" size="small" className="w-full border-gray-300 text-gray-700 hover:text-blue-600 hover:border-blue-500 text-xs h-7">
                                                            启动
                                                        </ButtonPro>
                                                    </div>

                                                    {/* TensorBoard */}
                                                    <div className="border border-gray-200 rounded-lg p-3 w-40 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer">
                                                        <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center p-1 transition-transform group-hover:scale-105">
                                                            <img src="/icons/monitor.png" alt="TensorBoard" className="w-full h-full object-contain" />
                                                        </div>
                                                        <ButtonPro type="default" size="small" className="w-full border-gray-300 text-gray-700 hover:text-blue-600 hover:border-blue-500 text-xs h-7">
                                                            启动
                                                        </ButtonPro>
                                                    </div>

                                                    {/* Debug Tool */}
                                                    <div className="border border-gray-200 rounded-lg p-3 w-40 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:shadow-md transition-all bg-white group cursor-pointer">
                                                        <div className="w-12 h-12 bg-gray-50 rounded-md flex items-center justify-center border border-gray-100 transition-transform group-hover:scale-105">
                                                            <BugOutlined className="text-2xl text-gray-500" />
                                                        </div>
                                                        <ButtonPro type="default" size="small" className="w-full border-gray-300 text-gray-700 hover:text-blue-600 hover:border-blue-500 text-xs h-7">
                                                            调试
                                                        </ButtonPro>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Bottom Section: Connection Info */}
                                            <div>
                                                <div className="text-sm font-medium text-gray-700 mb-3 border-l-4 border-tech-green pl-3">连接端口</div>
                                                <div className="flex gap-6 items-start">
                                                    {/* SSH Info - Fixed width card to prevent "too wide" look */}
                                                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 w-[400px]">
                                                        <div className="text-xs font-medium text-gray-500 mb-3 flex items-center justify-between uppercase tracking-wider">
                                                            SSH连接
                                                            <QuestionCircleOutlined className="text-gray-300 cursor-help" />
                                                        </div>
                                                        <div className="space-y-3">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="text-xs text-gray-400 w-16 shrink-0">Command</span>
                                                                <div className="flex-1 flex items-center gap-2 bg-gray-50 px-2 py-1.5 rounded border border-gray-100 overflow-hidden">
                                                                    <code className="text-xs text-gray-700 font-mono truncate select-all">ssh root@{selectedInstance.ip} -p 22</code>
                                                                    <CopyOutlined className="text-gray-400 hover:text-blue-500 cursor-pointer text-xs ml-auto" />
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="text-xs text-gray-400 w-16 shrink-0">Password</span>
                                                                <div className="flex-1 flex items-center gap-2 bg-gray-50 px-2 py-1.5 rounded border border-gray-100 overflow-hidden">
                                                                    <span className="text-xs text-gray-700 font-mono">●●●●●●●●</span>
                                                                    <CopyOutlined className="text-gray-400 hover:text-blue-500 cursor-pointer text-xs ml-auto" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Interactive Ports - Allow growth or fixed width */}
                                                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 w-[400px]">
                                                        <div className="text-xs font-medium text-gray-500 mb-3 flex items-center justify-between uppercase tracking-wider">
                                                            交互端口
                                                            <ButtonPro type="text" size="small" icon={<PlusOutlined />} className="text-blue-500 hover:bg-blue-50 h-5 text-xs">Add</ButtonPro>
                                                        </div>
                                                        <div className="bg-gray-50 rounded border border-dashed border-gray-200 flex flex-col items-center justify-center p-2 min-h-[88px]">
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
                                            <div className="flex-1 bg-gray-900 rounded-lg p-6 font-mono text-xs text-gray-300 overflow-auto shadow-inner custom-scrollbar leading-relaxed min-h-[calc(100vh-450px)]">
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

                                    {detailView === 'monitoring' && (
                                        <MonitoringPanel instance={selectedInstance} />
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <Empty description="请从上方选择一个实例查看详情" />
                            </div>
                        )}
                    </div>
                </div>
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
                            {/* Hyperparameters */}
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
                                <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-200 overflow-x-auto max-h-24 overflow-y-auto custom-scrollbar">
                                    <code>python train.py {job.config.params.map(p => `--${p.key} ${p.value}`).join(' ')}</code>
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
                            {job.config.gpu !== undefined && job.config.gpu > 0 && (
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
            label: <span><FolderOutlined className="mr-1" />产出</span>,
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
        ...((type === 'training' || type === 'finetune') ? [{
            key: 'subtasks',
            label: <span><AppstoreAddOutlined className="mr-1" />子任务</span>,
            children: <SubTaskPanel job={job} />,
        }] : []),
        {
            key: 'metrics',
            label: <span><LineChartOutlined className="mr-1" />指标数据 (Aim)</span>,
            children: (
                <div className="h-[700px] bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col shadow-sm animate-fade-in">
                    {/* Aim Header Mock - Keep for flavor */}
                    <div className="bg-[#1c2833] text-white px-4 py-3 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-3">
                            <span className="font-bold text-lg tracking-tight">Aim</span>
                            <span className="text-gray-400 text-xs px-2 py-0.5 border border-gray-600 rounded">Experiment Tracker</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-300">
                            <Space>
                                <span className="cursor-pointer text-white font-medium border-b-2 border-blue-500 pb-3 -mb-3">Metrics</span>
                                <span className="cursor-pointer hover:text-white transition-colors">Params</span>
                                <span className="cursor-pointer hover:text-white transition-colors">Images</span>
                                <div className="w-px h-4 bg-gray-600 mx-2"></div>
                                <ButtonPro type="primary" size="small" className="bg-blue-600 border-none text-xs">Refresh Data</ButtonPro>
                            </Space>
                        </div>
                    </div>

                    {/* Aim UI Embed */}
                    <div className="flex-1 bg-gray-50 relative overflow-hidden">
                        <iframe
                            src="http://192.168.110.30:43800/metrics?grouping=O-JTdCJTIyY29sb3IlMjI6JTVCJTVELCUyMnN0cm9rZSUyMjolNUIlNUQsJTIyY2hhcnQlMjI6JTVCJTIybmFtZSUyMiU1RCwlMjJyZXZlcnNlTW9kZSUyMjolN0IlMjJjb2xvciUyMjpmYWxzZSwlMjJzdHJva2UlMjI6ZmFsc2UsJTIyY2hhcnQlMjI6ZmFsc2UlN0QsJTIyaXNBcHBsaWVkJTIyOiU3QiUyMmNvbG9yJTIyOnRydWUsJTIyc3Ryb2tlJTIyOnRydWUsJTIyY2hhcnQlMjI6dHJ1ZSU3RCwlMjJwZXJzaXN0ZW5jZSUyMjolN0IlMjJjb2xvciUyMjpmYWxzZSwlMjJzdHJva2UlMjI6ZmFsc2UlN0QsJTIyc2VlZCUyMjolN0IlMjJjb2xvciUyMjoxMCwlMjJzdHJva2UlMjI6MTAlN0QsJTIycGFsZXR0ZUluZGV4JTIyOjAlN0Q&chart=O-JTdCJTIyaGlnaGxpZ2h0TW9kZSUyMjoyLCUyMmlnbm9yZU91dGxpZXJzJTIyOnRydWUsJTIyem9vbSUyMjolN0IlMjJhY3RpdmUlMjI6ZmFsc2UsJTIybW9kZSUyMjoxLCUyMmhpc3RvcnklMjI6JTVCJTVEJTdELCUyMmF4ZXNTY2FsZVR5cGUlMjI6JTdCJTIyeEF4aXMlMjI6JTIybGluZWFyJTIyLCUyMnlBeGlzJTIyOiUyMmxpbmVhciUyMiU3RCwlMjJheGVzU2NhbGVSYW5nZSUyMjolN0IlMjJ5QXhpcyUyMjolN0IlN0QsJTIyeEF4aXMlMjI6JTdCJTdEJTdELCUyMnNtb290aGluZyUyMjolN0IlMjJhbGdvcml0aG0lMjI6JTIyRVhQT05FTlRJQUxfTU9WSU5HX0FWRVJBR0UlMjIsJTIyZmFjdG9yJTIyOjAuNiwlMjJjdXJ2ZUludGVycG9sYXRpb24lMjI6JTIyY3VydmVMaW5lYXIlMjIsJTIyaXNBcHBsaWVkJTIyOmZhbHNlJTdELCUyMmFsaWdubWVudENvbmZpZyUyMjolN0IlMjJtZXRyaWMlMjI6JTIyJTIyLCUyMnR5cGUlMjI6JTIyc3RlcCUyMiU3RCwlMjJkZW5zaXR5VHlwZSUyMjo1MDAsJTIyYWdncmVnYXRpb25Db25maWclMjI6JTdCJTIybWV0aG9kcyUyMjolN0IlMjJhcmVhJTIyOjEsJTIybGluZSUyMjowJTdELCUyMmlzQXBwbGllZCUyMjpmYWxzZSwlMjJpc0VuYWJsZWQlMjI6dHJ1ZSU3RCwlMjJ0b29sdGlwJTIyOiU3QiUyMmFwcGVhcmFuY2UlMjI6JTIyYXV0byUyMiwlMjJkaXNwbGF5JTIyOnRydWUsJTIyc2VsZWN0ZWRGaWVsZHMlMjI6JTVCJTVEJTdELCUyMmxlZ2VuZHMlMjI6JTdCJTIyZGlzcGxheSUyMjp0cnVlLCUyMm1vZGUlMjI6JTIycGlubmVkJTIyJTdELCUyMmZvY3VzZWRTdGF0ZSUyMjolN0IlMjJhY3RpdmUlMjI6ZmFsc2UsJTIya2V5JTIyOiUyMk8tSlRkQ0pUSXljblZ1U0dGemFDVXlNam9sTWpJeE1tSTBaREV5WVdVMFpHUTBNakEzT1RCaE1HWTVOVFFsTWpJc0pUSXliV1YwY21salRtRnRaU1V5TWpvbE1qSmZYM041YzNSbGJWOWZjRjl0WlcxdmNubGZjR1Z5WTJWdWRDVXlNaXdsTWpKMGNtRmpaVU52Ym5SbGVIUWxNakk2SlRkQ0pUZEVKVGRFJTIyLCUyMnhWYWx1ZSUyMjowLCUyMnlWYWx1ZSUyMjowLjI5NTUxLCUyMmNoYXJ0SW5kZXglMjI6MCwlMjJ2aXNJZCUyMjolMjIwJTIyJTdEJTdE&select=O-JTdCJTIyb3B0aW9ucyUyMjolNUIlN0IlMjJsYWJlbCUyMjolMjJsb3NzJTIyLCUyMmdyb3VwJTIyOiUyMmxvc3MlMjIsJTIydHlwZSUyMjolMjJtZXRyaWNzJTIyLCUyMmNvbG9yJTIyOiUyMiMzRTcyRTclMjIsJTIya2V5JTIyOiUyMk8tSlRkQ0pUSXliV1YwY21salRtRnRaU1V5TWpvbE1qSnNiM056SlRJeUxDVXlNbU52Ym5SbGVIUk9ZVzFsSlRJeU9pVXlNaVV5TWlVM1JBJTIyLCUyMnZhbHVlJTIyOiU3QiUyMm9wdGlvbl9uYW1lJTIyOiUyMmxvc3MlMjIsJTIyY29udGV4dCUyMjpudWxsJTdEJTdEJTVELCUyMnF1ZXJ5JTIyOiUyMiUyMiwlMjJhZHZhbmNlZE1vZGUlMjI6ZmFsc2UsJTIyYWR2YW5jZWRRdWVyeSUyMjolMjIlMjIlN0Q"
                            className="w-full h-full border-none"
                            title="Aim UI"
                            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                        />
                    </div>
                </div>
            ),
        },
    ];

    const handleSaveToCommon = () => {
        const initialConfig = {
            name: `${job.name}-配置副本`,
            category: type,
            description: `基于任务 ${job.name} 创建的常用配置`,
            icon: '📋',
            config: job.config,
        };
        message.success('正在跳转创建页面...');
        navigate('/configs/new', { state: { initialConfig } });
    };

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

            {(activeTab === 'config') && (
                <div className="mt-8 mb-8 flex justify-center animate-slide-up-fade">
                    <ButtonPro
                        size="large"
                        type="primary"
                        gradient
                        icon={<FolderOutlined />}
                        onClick={handleSaveToCommon}
                        className="min-w-[200px] shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
                    >
                        保存到常用配置
                    </ButtonPro>
                </div>
            )}
        </PageContainer>
    );
};

export default JobDetailPage;
