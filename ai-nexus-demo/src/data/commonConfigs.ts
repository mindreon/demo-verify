import type { JobConfigValues } from '../components/features/JobConfigForm';

export type ConfigCategory = 'development' | 'training' | 'finetune' | 'evaluation' | 'inference';

export interface CommonConfig {
    id: string;
    name: string;
    category: ConfigCategory;
    description?: string;
    icon?: string;
    config: Partial<JobConfigValues>;
    createdAt: string;
    isBuiltIn?: boolean;
}

export const categoryLabels: Record<ConfigCategory, string> = {
    development: '开发环境',
    training: '训练服务',
    finetune: '微调服务',
    evaluation: '评估服务',
    inference: '推理服务',
};

export const categoryColors: Record<ConfigCategory, string> = {
    development: 'blue',
    training: 'green',
    finetune: 'purple',
    evaluation: 'orange',
    inference: 'cyan',
};

// Built-in default configurations
export const builtInConfigs: CommonConfig[] = [
    {
        id: 'builtin-dev-1',
        name: 'Python 开发环境',
        category: 'development',
        description: '基础 Python 开发环境，适合调试和测试',
        icon: '🐍',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'pytorch:2.1.0-cuda11.8',
            model: 'llama2-7b',
            dataset: ['alpaca-zh'],
            resourcePool: 'default',
            cpu: 4,
            memory: 8,
            command: 'python main.py --debug',
            params: [
                { key: 'debug_mode', value: 'true', displayName: '调试模式', type: 'boolean' },
            ],
            env: [
                { key: 'PYTHONPATH', value: '/workspace' },
            ],
        },
    },
    {
        id: 'builtin-dev-2',
        name: 'Jupyter Notebook 环境',
        category: 'development',
        description: 'Jupyter Notebook 交互式开发环境',
        icon: '📓',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'jupyter/datascience-notebook:latest',
            model: 'bert-base',
            dataset: ['imdb-reviews', 'sst2'],
            resourcePool: 'default',
            cpu: 4,
            memory: 16,
            command: 'jupyter notebook --ip=0.0.0.0 --port=8888 --allow-root',
            params: [],
            env: [
                { key: 'JUPYTER_TOKEN', value: 'ai-nexus' },
            ],
        },
    },
    {
        id: 'builtin-train-1',
        name: 'LLM LoRA 微调训练',
        category: 'training',
        description: 'Qwen/Llama 模型 LoRA 微调配置，支持大规模语言模型高效微调',
        icon: '🚀',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'llama2-finetune:v1.0.0',
            model: 'qwen2-7b-instruct',
            dataset: ['alpaca-zh', 'sharegpt-zh'],
            resourcePool: 'gpu-a100',
            cpu: 8,
            memory: 64,
            command: 'llamafactory-cli train --config lora_sft.yaml',
            params: [
                { key: 'batch_size', value: '512', displayName: '批次大小', type: 'number', min: 128, max: 2048, step: 128, constraintText: '[128, 2048]' },
                { key: 'learning_rate', value: '7e-6', displayName: '学习率', type: 'string', constraintText: 'Float' },
                { key: 'n_epochs', value: '3', displayName: '训练轮数', type: 'number', min: 1, max: 200, constraintText: '[1, 200]' },
                { key: 'lora_rank', value: '64', displayName: 'LoRA Rank', type: 'number', min: 8, max: 256 },
                { key: 'lora_alpha', value: '128', displayName: 'LoRA Alpha', type: 'number', min: 16, max: 512 },
            ],
            env: [
                { key: 'CUDA_VISIBLE_DEVICES', value: '0,1,2,3' },
                { key: 'WANDB_PROJECT', value: 'llm-finetune' },
            ],
        },
    },
    {
        id: 'builtin-train-2',
        name: 'CV 图像分类训练',
        category: 'training',
        description: 'ResNet/ViT 图像分类模型训练，支持 ImageNet 格式数据集',
        icon: '🖼️',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'pytorch:2.1.0-cuda11.8',
            model: 'resnet50',
            dataset: ['imagenet-1k', 'cifar-100'],
            resourcePool: 'gpu-4090',
            cpu: 4,
            memory: 32,
            command: 'python train.py --model resnet50 --data /data/imagenet',
            params: [
                { key: 'batch_size', value: '64', displayName: '批次大小', type: 'number', min: 8, max: 256, step: 8, constraintText: '[8, 256]' },
                { key: 'learning_rate', value: '0.001', displayName: '学习率', type: 'string' },
                { key: 'epochs', value: '100', displayName: '训练轮数', type: 'number', min: 1, max: 500 },
                { key: 'optimizer', value: 'adamw', displayName: '优化器', type: 'select', options: ['sgd', 'adam', 'adamw'] },
            ],
            env: [
                { key: 'DATA_DIR', value: '/data/imagenet' },
            ],
        },
    },
    {
        id: 'builtin-finetune-1',
        name: 'Qwen2 全量微调',
        category: 'finetune',
        description: 'Qwen2 模型全参数微调，适合特定领域深度定制',
        icon: '🔧',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'huggingface/transformers:4.36.0',
            model: 'qwen2-7b-instruct',
            dataset: ['self-cognition', 'alpaca-zh'],
            resourcePool: 'gpu-a100',
            cpu: 16,
            memory: 128,
            command: 'llamafactory-cli train --config full_sft.yaml',
            params: [
                { key: 'batch_size', value: '256', displayName: '批次大小', type: 'number' },
                { key: 'learning_rate', value: '1e-5', displayName: '学习率', type: 'string' },
                { key: 'warmup_steps', value: '100', displayName: '预热步数', type: 'number' },
                { key: 'gradient_accumulation_steps', value: '4', displayName: '梯度累积步数', type: 'number' },
            ],
            env: [
                { key: 'CUDA_VISIBLE_DEVICES', value: '0,1,2,3,4,5,6,7' },
            ],
        },
    },
    {
        id: 'builtin-eval-1',
        name: 'LLM 模型评估',
        category: 'evaluation',
        description: '大语言模型综合评估，支持 C-Eval、MMLU 等主流基准测试',
        icon: '📊',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'huggingface/transformers:4.36.0',
            model: 'qwen2-7b-instruct',
            dataset: ['c-eval', 'mmlu', 'gsm8k'],
            resourcePool: 'gpu-4090',
            cpu: 4,
            memory: 16,
            command: 'python run_eval.py --model qwen2 --benchmarks c-eval,mmlu',
            params: [
                { key: 'batch_size', value: '32', displayName: '批次大小', type: 'number' },
                { key: 'metrics', value: 'accuracy,f1', displayName: '评估指标', type: 'string' },
                { key: 'max_samples', value: '1000', displayName: '最大样本数', type: 'number' },
            ],
            env: [
                { key: 'EVAL_OUTPUT_DIR', value: '/output/eval_results' },
            ],
        },
    },
    {
        id: 'builtin-eval-2',
        name: 'CV 模型评估',
        category: 'evaluation',
        description: '计算机视觉模型评估，支持检测、分割、分类等任务',
        icon: '🎯',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'pytorch:2.1.0-cuda11.8',
            model: 'yolov8-large',
            dataset: ['coco-val2017'],
            resourcePool: 'gpu-4090',
            cpu: 4,
            memory: 16,
            command: 'python tools/test.py configs/yolo/yolov8.py checkpoint.pth',
            params: [
                { key: 'iou_threshold', value: '0.5', displayName: 'IoU 阈值', type: 'string' },
                { key: 'conf_threshold', value: '0.25', displayName: '置信度阈值', type: 'string' },
            ],
            env: [],
        },
    },
    {
        id: 'builtin-infer-1',
        name: 'vLLM 推理服务',
        category: 'inference',
        description: '基于 vLLM 的高性能大语言模型推理服务',
        icon: '⚡',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'vllm/vllm-openai:v0.2.7',
            model: 'qwen2-7b-instruct',
            dataset: [],
            resourcePool: 'gpu-a100',
            cpu: 8,
            memory: 64,
            command: 'python -m vllm.entrypoints.openai.api_server --model /models/qwen2-7b --port 8000',
            params: [
                { key: 'max_batch_size', value: '8', displayName: '最大批次', type: 'number', min: 1, max: 32 },
                { key: 'max_tokens', value: '2048', displayName: '最大Token数', type: 'number', min: 128, max: 8192 },
                { key: 'tensor_parallel_size', value: '2', displayName: '张量并行度', type: 'number', min: 1, max: 8 },
            ],
            env: [
                { key: 'CUDA_VISIBLE_DEVICES', value: '0,1' },
                { key: 'MODEL_PATH', value: '/models/qwen2-7b' },
            ],
        },
    },
    {
        id: 'builtin-infer-2',
        name: 'TensorRT-LLM 推理',
        category: 'inference',
        description: '基于 TensorRT-LLM 的极致优化推理服务',
        icon: '🔥',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'nvidia/cuda:12.2-runtime',
            model: 'llama2-13b',
            dataset: [],
            resourcePool: 'gpu-a100',
            cpu: 8,
            memory: 128,
            command: 'python run.py --model_dir /models/llama2-13b-trt --tokenizer_dir /models/llama2-13b',
            params: [
                { key: 'max_output_len', value: '4096', displayName: '最大输出长度', type: 'number' },
                { key: 'max_input_len', value: '4096', displayName: '最大输入长度', type: 'number' },
            ],
            env: [],
        },
    },
];

// localStorage key
const STORAGE_KEY = 'ai-nexus-common-configs';

// Get all configs (built-in + user saved)
export const getCommonConfigs = (): CommonConfig[] => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const userConfigs: CommonConfig[] = saved ? JSON.parse(saved) : [];
        return [...builtInConfigs, ...userConfigs];
    } catch {
        return builtInConfigs;
    }
};

// Save a new user config
export const saveCommonConfig = (config: Omit<CommonConfig, 'id' | 'createdAt' | 'isBuiltIn'>): CommonConfig => {
    const newConfig: CommonConfig = {
        ...config,
        id: `user-${Date.now()}`,
        createdAt: new Date().toISOString(),
        isBuiltIn: false,
    };

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const userConfigs: CommonConfig[] = saved ? JSON.parse(saved) : [];
        userConfigs.push(newConfig);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userConfigs));
    } catch (e) {
        console.error('Failed to save config:', e);
    }

    return newConfig;
};

// Delete a user config
export const deleteCommonConfig = (id: string): void => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const userConfigs: CommonConfig[] = saved ? JSON.parse(saved) : [];
        const filtered = userConfigs.filter(c => c.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (e) {
        console.error('Failed to delete config:', e);
    }
};

// Update a user config
export const updateCommonConfig = (id: string, updates: Partial<Omit<CommonConfig, 'id' | 'createdAt' | 'isBuiltIn'>>): void => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const userConfigs: CommonConfig[] = saved ? JSON.parse(saved) : [];
        const index = userConfigs.findIndex(c => c.id === id);
        if (index !== -1) {
            userConfigs[index] = { ...userConfigs[index], ...updates };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(userConfigs));
        }
    } catch (e) {
        console.error('Failed to update config:', e);
    }
};
