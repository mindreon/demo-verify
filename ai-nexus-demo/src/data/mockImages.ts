// 镜像类型定义
export interface ImageInfo {
    id: string;
    name: string;
    version: string;
    architectures: ('amd64' | 'arm64' | 'arm/v7')[];
    description?: string;
    source: 'platform' | 'personal';
    publisher: string;
    icon: string;
    categories: string[];
    pulls?: string;
    stars?: number;
    updated?: string;
}

// 平台镜像
export const platformImages: ImageInfo[] = [
    {
        id: 'p1',
        name: 'pytorch',
        version: '2.1.0-cuda11.8',
        architectures: ['amd64', 'arm64'],
        description: 'PyTorch 深度学习框架，预装 CUDA 11.8',
        source: 'platform',
        publisher: 'PyTorch',
        icon: '🔥',
        categories: ['AI/ML', 'Deep Learning'],
        pulls: '10M+',
        stars: 2425,
        updated: '3 days ago'
    },
    {
        id: 'p2',
        name: 'tensorflow',
        version: '2.15.0-gpu',
        architectures: ['amd64', 'arm64', 'arm/v7'],
        description: 'TensorFlow 机器学习框架，GPU 版本',
        source: 'platform',
        publisher: 'Google',
        icon: '🧠',
        categories: ['AI/ML', 'Deep Learning'],
        pulls: '50M+',
        stars: 21171,
        updated: '5 hours ago'
    },
    {
        id: 'p3',
        name: 'nvidia/cuda',
        version: '12.2-runtime',
        architectures: ['amd64'],
        description: 'NVIDIA CUDA 运行时环境',
        source: 'platform',
        publisher: 'NVIDIA',
        icon: '💚',
        categories: ['GPU', 'Computing'],
        pulls: '100M+',
        stars: 3460,
        updated: '7 days ago'
    },
    {
        id: 'p4',
        name: 'python',
        version: '3.11-slim',
        architectures: ['amd64', 'arm64', 'arm/v7'],
        description: 'Python 3.11 精简版基础镜像',
        source: 'platform',
        publisher: 'Python',
        icon: '🐍',
        categories: ['Languages', 'Base'],
        pulls: '1B+',
        stars: 11455,
        updated: '3 days ago'
    },
    {
        id: 'p5',
        name: 'jupyter/datascience-notebook',
        version: 'latest',
        architectures: ['amd64', 'arm64'],
        description: 'Jupyter 数据科学全栈环境',
        source: 'platform',
        publisher: 'Jupyter',
        icon: '📓',
        categories: ['AI/ML', 'Data Science'],
        pulls: '5M+',
        stars: 13515,
        updated: '1 day ago'
    },
    {
        id: 'p6',
        name: 'huggingface/transformers',
        version: '4.36.0',
        architectures: ['amd64', 'arm64'],
        description: 'Hugging Face Transformers 预训练模型库',
        source: 'platform',
        publisher: 'Hugging Face',
        icon: '🤗',
        categories: ['AI/ML', 'NLP'],
        pulls: '8M+',
        stars: 14768,
        updated: '1 day ago'
    },
    {
        id: 'p7',
        name: 'vllm/vllm-openai',
        version: 'v0.2.7',
        architectures: ['amd64'],
        description: '高吞吐量 LLM 推理引擎，兼容 OpenAI API',
        source: 'platform',
        publisher: 'vLLM',
        icon: '⚡',
        categories: ['AI/ML', 'LLM'],
        pulls: '2M+',
        stars: 8532,
        updated: '2 days ago'
    },
    {
        id: 'p8',
        name: 'llama2-finetune',
        version: 'v1.0.0',
        architectures: ['amd64'],
        description: 'Llama 2 模型微调镜像，预装 LoRA/QLoRA',
        source: 'platform',
        publisher: 'AI-Nexus',
        icon: '🦙',
        categories: ['AI/ML', 'LLM'],
        pulls: '500K',
        stars: 1234,
        updated: '1 week ago'
    },
    {
        id: 'p9',
        name: 'chatglm3-train',
        version: '6b-v1',
        architectures: ['amd64'],
        description: 'ChatGLM3 6B 训练环境',
        source: 'platform',
        publisher: 'THUDM',
        icon: '💬',
        categories: ['AI/ML', 'LLM'],
        pulls: '1M+',
        stars: 5678,
        updated: '4 days ago'
    },
];

// 个人镜像
export const personalImages: ImageInfo[] = [
    {
        id: 'u1',
        name: 'sanmu/llm-finetune',
        version: 'v2.0',
        architectures: ['amd64'],
        description: '基于 LoRA 的大模型微调镜像，已预装常用依赖',
        source: 'personal',
        publisher: 'SanMu',
        icon: '🎯',
        categories: ['AI/ML', 'LLM'],
        pulls: '1.2K',
        stars: 23,
        updated: '2 hours ago'
    },
    {
        id: 'u2',
        name: 'sanmu/pytorch-dev',
        version: 'latest',
        architectures: ['amd64', 'arm64'],
        description: '个人开发用 PyTorch 环境，包含 Jupyter Lab',
        source: 'personal',
        publisher: 'SanMu',
        icon: '🛠️',
        categories: ['AI/ML', 'Deep Learning'],
        pulls: '856',
        stars: 12,
        updated: '1 day ago'
    },
    {
        id: 'u3',
        name: 'sanmu/model-serving',
        version: 'v1.5',
        architectures: ['amd64'],
        description: '轻量级模型推理服务镜像',
        source: 'personal',
        publisher: 'SanMu',
        icon: '🚀',
        categories: ['AI/ML', 'Inference'],
        pulls: '2.3K',
        stars: 45,
        updated: '5 days ago'
    },
];

// 所有镜像
export const mockImages: ImageInfo[] = [...platformImages, ...personalImages];

// 获取镜像支持的架构
export const getSupportedArchitectures = (imageName: string): ('amd64' | 'arm64' | 'arm/v7')[] => {
    const image = mockImages.find(img => imageName.includes(img.name) || `${img.name}:${img.version}` === imageName);
    return image ? image.architectures : ['amd64', 'arm64'];
};

// 筛选器配置
export const imageFilterConfig = {
    categories: [
        { label: 'AI/ML', value: 'AI/ML' },
        { label: 'Deep Learning', value: 'Deep Learning' },
        { label: 'NLP', value: 'NLP' },
        { label: 'LLM', value: 'LLM' },
        { label: 'Data Science', value: 'Data Science' },
        { label: 'Languages', value: 'Languages' },
        { label: 'GPU', value: 'GPU' },
        { label: 'Base', value: 'Base' },
    ],
    architectures: [
        { label: 'amd64', value: 'amd64' },
        { label: 'arm64', value: 'arm64' },
        { label: 'arm/v7', value: 'arm/v7' },
    ],
};

// 架构颜色映射
export const archColors: { [key: string]: string } = {
    'amd64': 'blue',
    'arm64': 'green',
    'arm/v7': 'orange',
};
