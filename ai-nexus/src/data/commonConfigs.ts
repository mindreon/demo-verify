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
            image: 'pytorch:2.0.1',
            resourcePool: 'default',
            cpu: 4,
            memory: 8,
            params: [],
            env: [],
        },
    },
    {
        id: 'builtin-train-1',
        name: 'LLM 微调训练',
        category: 'training',
        description: 'Qwen/Llama 模型 LoRA 微调配置',
        icon: '🚀',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'pytorch:2.0.1',
            resourcePool: 'gpu-a100',
            cpu: 8,
            memory: 64,
            model: 'llama2-7b',
            params: [
                { key: 'batch_size', value: '512', displayName: '批次大小', type: 'number', min: 128, max: 2048, step: 128, constraintText: '[128, 2048]' },
                { key: 'learning_rate', value: '7e-6', displayName: '学习率', type: 'string', constraintText: 'Float' },
                { key: 'n_epochs', value: '3', displayName: '训练轮数', type: 'number', min: 1, max: 200, constraintText: '[1, 200]' },
            ],
            env: [],
        },
    },
    {
        id: 'builtin-train-2',
        name: 'CV 图像分类训练',
        category: 'training',
        description: 'ResNet 图像分类模型训练',
        icon: '🖼️',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'pytorch:2.0.1',
            resourcePool: 'gpu-4090',
            cpu: 4,
            memory: 32,
            model: 'resnet50',
            params: [
                { key: 'batch_size', value: '64', displayName: '批次大小', type: 'number', min: 8, max: 256, step: 8, constraintText: '[8, 256]' },
                { key: 'learning_rate', value: '0.001', displayName: '学习率', type: 'string' },
                { key: 'epochs', value: '100', displayName: '训练轮数', type: 'number', min: 1, max: 500 },
            ],
            env: [],
        },
    },
    {
        id: 'builtin-eval-1',
        name: 'NLP 模型评估',
        category: 'evaluation',
        description: 'BERT/GPT 模型评估配置',
        icon: '📊',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'pytorch:2.0.1',
            resourcePool: 'gpu-4090',
            cpu: 4,
            memory: 16,
            model: 'bert-base',
            params: [
                { key: 'batch_size', value: '32', displayName: '批次大小', type: 'number' },
                { key: 'metrics', value: 'accuracy,f1', displayName: '评估指标', type: 'string' },
            ],
            env: [],
        },
    },
    {
        id: 'builtin-infer-1',
        name: 'LLM 推理服务',
        category: 'inference',
        description: '大语言模型在线推理服务',
        icon: '⚡',
        isBuiltIn: true,
        createdAt: new Date().toISOString(),
        config: {
            arch: 'amd64',
            image: 'pytorch:2.0.1',
            resourcePool: 'gpu-a100',
            cpu: 8,
            memory: 64,
            model: 'llama2-7b',
            params: [
                { key: 'max_batch_size', value: '8', displayName: '最大批次', type: 'number', min: 1, max: 32 },
                { key: 'max_tokens', value: '2048', displayName: '最大Token数', type: 'number', min: 128, max: 8192 },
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
