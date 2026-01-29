import type { InferenceService, InferenceSession } from '../types/inferenceTypes';

// Mock 推理服务数据
export const mockInferenceServices: InferenceService[] = [
    {
        id: '1',
        name: 'Llama2-Chat-Prod',
        group: 'AIGC-Prod',
        status: 'Healthy',
        apiEndpoint: 'http://inference.ai-nexus.com/v1/chat/completions',
        gatewayConfig: {
            enabled: true,
            subpath: '/llama2-chat',
            rateLimit: 100,
            timeout: 30,
            authType: 'apiKey',
        },
        user: 'admin',
        createdAt: '2023-10-15 08:00:00',
        versions: [
            {
                id: 'v1-main',
                name: '主版本',
                type: 'main',
                status: 'Running',
                trafficWeight: 80,
                replicas: 4,
                createdAt: '2023-10-15 08:00:00',
                config: {
                    image: 'llama2-chat:v1.2.0',
                    cpu: 16,
                    memory: 64,
                    gpu: 2,
                    acceleratorModel: 'NVIDIA A100',
                    resourcePoolId: 'pool-gpu-prod',
                    env: [{ key: 'MODEL_PATH', value: '/models/llama2-7b' }],
                    params: [{ key: 'max_tokens', value: '4096' }],
                },
                pods: [
                    { name: 'llama2-main-pod-0', status: 'Running', ip: '10.244.1.10', createdAt: '2023-10-15 08:05:00' },
                    { name: 'llama2-main-pod-1', status: 'Running', ip: '10.244.1.11', createdAt: '2023-10-15 08:05:00' },
                    { name: 'llama2-main-pod-2', status: 'Running', ip: '10.244.1.12', createdAt: '2023-10-15 08:05:00' },
                    { name: 'llama2-main-pod-3', status: 'Running', ip: '10.244.1.13', createdAt: '2023-10-15 08:05:00' },
                ],
            },
            {
                id: 'v1-canary',
                name: '灰度版本',
                type: 'canary',
                status: 'Running',
                trafficWeight: 15,
                replicas: 2,
                createdAt: '2023-10-20 10:00:00',
                config: {
                    image: 'llama2-chat:v1.3.0-beta',
                    cpu: 16,
                    memory: 64,
                    gpu: 2,
                    acceleratorModel: 'NVIDIA A100',
                    resourcePoolId: 'pool-gpu-prod',
                    env: [{ key: 'MODEL_PATH', value: '/models/llama2-7b-v13' }],
                    params: [{ key: 'max_tokens', value: '8192' }],
                },
                pods: [
                    { name: 'llama2-canary-pod-0', status: 'Running', ip: '10.244.2.20', createdAt: '2023-10-20 10:05:00' },
                    { name: 'llama2-canary-pod-1', status: 'Running', ip: '10.244.2.21', createdAt: '2023-10-20 10:05:00' },
                ],
            },
            {
                id: 'v1-ab',
                name: 'AB测试',
                type: 'ab',
                status: 'Running',
                trafficWeight: 5,
                replicas: 1,
                createdAt: '2023-10-25 14:00:00',
                config: {
                    image: 'llama2-chat:v1.4.0-exp',
                    cpu: 16,
                    memory: 64,
                    gpu: 2,
                    acceleratorModel: 'NVIDIA A100',
                    resourcePoolId: 'pool-gpu-prod',
                    env: [{ key: 'MODEL_PATH', value: '/models/llama2-7b-exp' }],
                    params: [{ key: 'max_tokens', value: '4096' }, { key: 'temperature', value: '0.8' }],
                },
                pods: [
                    { name: 'llama2-ab-pod-0', status: 'Running', ip: '10.244.3.30', createdAt: '2023-10-25 14:05:00' },
                ],
            },
        ],
    },
    {
        id: '2',
        name: 'Stable-Diffusion-XL',
        group: 'Experimental',
        status: 'Mixed',
        apiEndpoint: 'http://inference.ai-nexus.com/v1/images/generations',
        gatewayConfig: {
            enabled: true,
            subpath: '/sd-xl',
            rateLimit: 50,
            timeout: 60,
            authType: 'none',
        },
        user: 'researcher_2',
        createdAt: '2023-10-18 11:20:00',
        versions: [
            {
                id: 'v2-main',
                name: '主版本',
                type: 'main',
                status: 'Running',
                trafficWeight: 100,
                replicas: 3,
                createdAt: '2023-10-18 11:20:00',
                config: {
                    image: 'sd-xl:v0.9.5',
                    cpu: 8,
                    memory: 32,
                    gpu: 1,
                    acceleratorModel: 'NVIDIA A100',
                    resourcePoolId: 'pool-gpu-prod',
                    env: [],
                    params: [],
                },
                pods: [
                    { name: 'sdxl-main-pod-0', status: 'Running', ip: '10.244.4.40', createdAt: '2023-10-18 11:25:00' },
                    { name: 'sdxl-main-pod-1', status: 'Pending', ip: '10.244.4.41', createdAt: '2023-10-18 11:25:00' },
                    { name: 'sdxl-main-pod-2', status: 'Error', ip: '10.244.4.42', createdAt: '2023-10-18 11:25:00' },
                ],
            },
        ],
    },
    {
        id: '3',
        name: 'Qwen2-72B-Instruct',
        group: 'NLP-Team',
        status: 'Healthy',
        apiEndpoint: 'http://inference.ai-nexus.com/v1/chat/completions/qwen',
        gatewayConfig: {
            enabled: true,
            rateLimit: 200,
            timeout: 45,
            authType: 'apiKey',
        },
        user: 'nlp_lead',
        createdAt: '2023-11-01 09:00:00',
        versions: [
            {
                id: 'v3-main',
                name: '主版本',
                type: 'main',
                status: 'Running',
                trafficWeight: 70,
                replicas: 8,
                createdAt: '2023-11-01 09:00:00',
                config: {
                    image: 'qwen2:72b-instruct-v1.0',
                    cpu: 32,
                    memory: 256,
                    gpu: 8,
                    acceleratorModel: 'NVIDIA H100',
                    resourcePoolId: 'pool-gpu-prod',
                    env: [],
                    params: [{ key: 'max_tokens', value: '32768' }],
                },
                pods: [
                    { name: 'qwen2-main-0', status: 'Running', ip: '10.244.5.50', createdAt: '2023-11-01 09:05:00' },
                    { name: 'qwen2-main-1', status: 'Running', ip: '10.244.5.51', createdAt: '2023-11-01 09:05:00' },
                    { name: 'qwen2-main-2', status: 'Running', ip: '10.244.5.52', createdAt: '2023-11-01 09:05:00' },
                    { name: 'qwen2-main-3', status: 'Running', ip: '10.244.5.53', createdAt: '2023-11-01 09:05:00' },
                    { name: 'qwen2-main-4', status: 'Running', ip: '10.244.5.54', createdAt: '2023-11-01 09:05:00' },
                    { name: 'qwen2-main-5', status: 'Running', ip: '10.244.5.55', createdAt: '2023-11-01 09:05:00' },
                    { name: 'qwen2-main-6', status: 'Running', ip: '10.244.5.56', createdAt: '2023-11-01 09:05:00' },
                    { name: 'qwen2-main-7', status: 'Running', ip: '10.244.5.57', createdAt: '2023-11-01 09:05:00' },
                ],
            },
            {
                id: 'v3-canary',
                name: '灰度版本',
                type: 'canary',
                status: 'Running',
                trafficWeight: 30,
                replicas: 2,
                createdAt: '2023-11-10 15:00:00',
                config: {
                    image: 'qwen2:72b-instruct-v1.1-beta',
                    cpu: 32,
                    memory: 256,
                    gpu: 8,
                    acceleratorModel: 'NVIDIA H100',
                    resourcePoolId: 'pool-gpu-prod',
                    env: [],
                    params: [{ key: 'max_tokens', value: '65536' }],
                },
                pods: [
                    { name: 'qwen2-canary-0', status: 'Running', ip: '10.244.6.60', createdAt: '2023-11-10 15:05:00' },
                    { name: 'qwen2-canary-1', status: 'Running', ip: '10.244.6.61', createdAt: '2023-11-10 15:05:00' },
                ],
            },
        ],
    },
];

// Mock 推理会话数据
export const mockInferenceSessions: InferenceSession[] = [
    {
        id: 'session-1',
        serviceId: '1',
        versionId: 'v1-main',
        mode: 'chat',
        title: 'AI助手对话 - 代码问题',
        createdAt: '2023-10-28 14:30:00',
        updatedAt: '2023-10-28 14:45:00',
        messages: [
            {
                role: 'user',
                content: '帮我写一个Python快速排序算法',
                timestamp: '2023-10-28 14:30:00',
            },
            {
                role: 'assistant',
                content: '好的，这是一个Python快速排序的实现：\n\n```python\ndef quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)\n```\n\n这个实现使用了列表推导式，清晰简洁。时间复杂度平均为O(n log n)。',
                timestamp: '2023-10-28 14:30:05',
            },
            {
                role: 'user',
                content: '能解释一下pivot的选择吗？',
                timestamp: '2023-10-28 14:35:00',
            },
            {
                role: 'assistant',
                content: 'Pivot（基准值）的选择是快速排序的关键：\n\n1. **中间元素法**（上面代码使用）：选择数组中间位置的元素\n2. **随机选择法**：随机选取一个元素作为pivot\n3. **三数取中法**：取首、尾、中三个元素的中间值\n\n好的pivot选择可以避免最坏情况（O(n²)）的发生。',
                timestamp: '2023-10-28 14:35:08',
            },
        ],
    },
    {
        id: 'session-2',
        serviceId: '1',
        mode: 'chat',
        title: '通用问答',
        createdAt: '2023-10-27 10:00:00',
        updatedAt: '2023-10-27 10:15:00',
        messages: [
            {
                role: 'user',
                content: '什么是Transformer架构？',
                timestamp: '2023-10-27 10:00:00',
            },
            {
                role: 'assistant',
                content: 'Transformer是一种深度学习架构，由Google在2017年的论文"Attention Is All You Need"中提出...',
                timestamp: '2023-10-27 10:00:10',
            },
        ],
    },
];

// 获取推理服务
export const getInferenceService = (id: string): InferenceService | undefined => {
    return mockInferenceServices.find(s => s.id === id);
};

// 获取服务的会话列表
export const getInferenceSessions = (serviceId: string): InferenceSession[] => {
    return mockInferenceSessions.filter(s => s.serviceId === serviceId);
};
