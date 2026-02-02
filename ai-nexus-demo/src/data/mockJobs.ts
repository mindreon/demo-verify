interface JobInstance {
    name: string;
    role: 'Master' | 'Worker';
    ip: string;
    status: 'Running' | 'Pending' | 'Completed' | 'Failed';
    resources: { cpu: number; mem: number; gpu: number; totalCpu: number; totalMem: number; totalGpu: number };
    logs: string[];
    sshPassword?: string;
    ports?: { name: string; port: number; type: string }[];
}

export interface JobDetail {
    id: string;
    key: string; // Compatible with Table dataSource
    name: string;
    type: 'training' | 'finetune' | 'evaluation' | 'development' | 'compression' | 'deployment' | 'conversion';
    status: 'Running' | 'Pending' | 'Completed' | 'Failed' | 'Mixed';
    group: string;
    user: string;
    createdAt: string;
    startedAt?: string;
    finishedAt?: string;
    duration?: string;
    replicas: number; // For list view
    replicaDetail?: string[]; // For list view
    image: string;
    baseModel?: string; // Specific to some types
    dataset?: string; // Specific to some types
    model?: string; // For evaluation
    accuracy?: string; // For evaluation
    resources: string; // List view summary
    desc?: string;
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
    metrics: { name: string; value: string | number; trend?: 'up' | 'down' }[];
    lossData?: { epoch: number; loss: number }[];
    subTasks?: any[]; // Keep flexible if needed
    instances: JobInstance[];
    logs: { time: string; level: 'info' | 'warning' | 'error'; message: string }[];
    outputs?: any[];
    endpoints?: { type: string; url: string; instanceIdx?: number }[];
}

const formatDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
};

const formatTime = (date: Date) => {
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${hh}:${min}:${ss}`;
};

const generateLogs = (count: number, startDate: Date) => {
    const logs = [];
    let currentTime = new Date(startDate.getTime());
    for (let i = 0; i < count; i++) {
        currentTime.setSeconds(currentTime.getSeconds() + Math.floor(Math.random() * 60));
        logs.push({
            time: formatTime(currentTime),
            level: (Math.random() > 0.95 ? 'warning' : 'info') as 'info' | 'warning',
            message: `Log entry #${i + 1}: System status check... process running normally. [Random ID: ${Math.random().toString(36).substring(7)}]`
        });
    }
    return logs;
};

const generateInstances = (count: number, jobId: string): JobInstance[] => {
    const instances: JobInstance[] = [];
    for (let i = 0; i < count; i++) {
        const instanceLogs = [];
        for (let j = 0; j < 200; j++) {
            instanceLogs.push(`[${i === 0 ? 'Master' : 'Worker'}-${i}] Process iteration ${j + 1}: processed batch ${Math.floor(Math.random() * 1000)} with loss ${(Math.random() * 0.5).toFixed(4)}.`);
        }

        instances.push({
            name: `${jobId}-${i === 0 ? 'master' : 'worker'}-${i}`,
            role: i === 0 ? 'Master' : 'Worker',
            ip: `10.244.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
            status: 'Running',
            resources: { cpu: 4, totalCpu: 8, mem: 16, totalMem: 32, gpu: 1, totalGpu: 1 },
            logs: instanceLogs,
            ports: []
        });
    }
    return instances;
};

const generateJobs = (type: JobDetail['type'], count: number, prefix: string): JobDetail[] => {
    const jobs: JobDetail[] = [];
    const baseModels = ['Llama2-7b', 'Qwen2-7b', 'Baichuan2-13b', 'ChatGLM3-6b'];
    const datasets = ['alpaca-en', 'medical-dialogue', 'code-python', 'math-gsm8k'];
    const statuses: JobDetail['status'][] = ['Running', 'Completed', 'Pending', 'Failed'];

    for (let i = 0; i < count; i++) {
        const id = `${prefix}-${i + 1}`;
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const replicaCount = Math.floor(Math.random() * 4) + 1;

        // Random date within last 10 days
        const createdAt = new Date();
        createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 10));

        // Started 5 mins after created
        const startedAt = new Date(createdAt.getTime());
        startedAt.setMinutes(startedAt.getMinutes() + 5);

        const baseModel = baseModels[i % baseModels.length];
        const dataset = datasets[i % datasets.length];
        const image = `nexus-ai/${type}:v${i}.0`;

        const endpoints = type === 'development' ? [
            { type: 'Jupyter', url: 'https://jupyter-lab.example.com', instanceIdx: 0 },
            { type: 'VSCode', url: 'https://vscode.example.com', instanceIdx: 0 },
            { type: 'SSH', url: `ssh://10.244.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`, instanceIdx: 0 }
        ] : [];

        jobs.push({
            id: id,
            key: id, // For table
            name: `${type === 'finetune' ? 'FineTune' : type === 'training' ? 'Train' : type === 'evaluation' ? 'Eval' : 'Dev'}-${baseModel}-${i + 1}`,
            type: type,
            status: status,
            group: ['NLP-Team', 'CV-Team', 'RecSys-Team'][Math.floor(Math.random() * 3)],
            user: ['admin', 'researcher', 'engineer'][Math.floor(Math.random() * 3)],
            createdAt: formatDate(createdAt),
            startedAt: formatDate(startedAt),
            replicas: replicaCount,
            replicaDetail: Array(replicaCount).fill(status),
            image: image,
            baseModel: baseModel,
            model: type === 'evaluation' ? baseModel : undefined,
            dataset: dataset,
            resources: `GPU: ${replicaCount}x A100`,
            accuracy: type === 'evaluation' ? (Math.random() * 100).toFixed(2) + '%' : undefined,
            endpoints: endpoints,
            config: {
                baseModel: baseModel,
                dataset: dataset,
                method: type === 'finetune' ? 'LoRA' : type === 'training' ? 'Full-Finetune' : 'MMLU',
                image: image,
                resourcePoolId: 'pool-gpu-prod',
                arch: 'amd64',
                cpu: 32,
                memory: 128,
                gpu: replicaCount,
                acceleratorModel: 'Tesla A100',
                network: 'eth0',
                replicas: replicaCount,
                params: [
                    { key: 'batch_size', value: '512' },
                    { key: 'learning_rate', value: '7e-6' }
                ],
                env: [
                    { key: 'NCCL_DEBUG', value: 'INFO' }
                ]
            },
            metrics: [
                { name: 'GPU Util', value: Math.floor(Math.random() * 100) + '%', trend: 'up' },
                { name: 'Memory', value: Math.floor(Math.random() * 100) + '%', trend: 'down' }
            ],
            lossData: Array.from({ length: 10 }, (_, k) => ({ epoch: k + 1, loss: Math.random() * 2 })),
            instances: generateInstances(replicaCount, id),
            logs: generateLogs(200, createdAt),
            outputs: [
                {
                    title: 'Checkpoints',
                    key: 'checkpoints',
                    children: Array.from({ length: 5 }, (_, k) => ({
                        title: `checkpoint-epoch-${k * 10}.pt`,
                        key: `ckpt-${k}`,
                        isLeaf: true,
                        type: 'model',
                        size: '2.5 GB'
                    }))
                },
                {
                    title: 'Logs & Metrics',
                    key: 'logs-metrics',
                    children: [
                        { title: 'training.log', key: 'train-log', isLeaf: true, type: 'log', size: '15 MB' },
                        { title: 'events.out.tfevents', key: 'tf-events', isLeaf: true, type: 'log', size: '45 MB' },
                        { title: 'system_metrics.json', key: 'sys-metrics', isLeaf: true, type: 'json', size: '1.2 MB' }
                    ]
                },
                {
                    title: 'Visualizations',
                    key: 'visualizations',
                    children: [
                        { title: 'loss_curve.png', key: 'loss-curve', isLeaf: true, type: 'image', size: '850 KB' },
                        { title: 'accuracy_chart.png', key: 'acc-chart', isLeaf: true, type: 'image', size: '920 KB' },
                        { title: 'confusion_matrix.png', key: 'conf-matrix', isLeaf: true, type: 'image', size: '1.5 MB' }
                    ]
                },
                {
                    title: 'Model Artifacts',
                    key: 'artifacts',
                    children: [
                        { title: 'pydantic_model.bin', key: 'model-bin', isLeaf: true, type: 'model', size: '500 MB' },
                        { title: 'config.json', key: 'cfg-json', isLeaf: true, type: 'json', size: '4 KB' },
                        { title: 'tokenizer.model', key: 'tok-model', isLeaf: true, type: 'model', size: '2 MB' }
                    ]
                }
            ],
            subTasks: Array.from({ length: 10 }, (_, k) => ({
                id: `sub-${k + 1}`,
                name: `SubTask-${k + 1}-Worker-${k % 4}`,
                status: ['Completed', 'Running', 'Pending', 'Failed'][Math.floor(Math.random() * 4)],
                progress: Math.floor(Math.random() * 100),
                startTime: formatTime(new Date(startedAt.getTime() + k * 60000)),
                endTime: formatTime(new Date(startedAt.getTime() + (k + 5) * 60000)),
                node: `worker-${k % 4}`
            }))
        });
    }
    return jobs;
};

export const mockTrainingJobs = generateJobs('training', 20, 'train');
export const mockFineTuneJobs = generateJobs('finetune', 20, 'ft');
export const mockEvaluationJobs = generateJobs('evaluation', 20, 'eval');
export const mockDevJobs = generateJobs('development', 20, 'dev');

// Generate 50 subtasks to cover potential references
export const mockSubTaskJobs = generateJobs('evaluation', 50, 'sub');

// Create a map for detail lookup
export const mockJobDetails: Record<string, JobDetail> = {};
[...mockTrainingJobs, ...mockFineTuneJobs, ...mockEvaluationJobs, ...mockDevJobs, ...mockSubTaskJobs].forEach(job => {
    mockJobDetails[job.id] = job;
});
