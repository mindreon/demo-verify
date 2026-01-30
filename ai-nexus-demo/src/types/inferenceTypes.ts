// 推理服务相关类型定义

// Pod信息
export interface InferencePod {
    name: string;
    status: 'Running' | 'Pending' | 'Error' | 'Terminating';
    ip: string;
    createdAt: string;
    resources?: {
        cpu: number;
        memory: number;
        gpu: number;
    };
}

// 版本配置
export interface VersionConfig {
    image: string;
    cpu: number;
    memory: number;
    gpu: number;
    acceleratorModel?: string;
    resourcePoolId: string;
    env: { key: string; value: string }[];
    params: { key: string; value: string }[];
    model: string;
}

// 版本类型
export interface InferenceVersion {
    id: string;
    name: string;           // 主版本, 灰度, v1, v2...
    type: 'main' | 'canary' | 'ab' | 'custom';
    status: 'Running' | 'Stopped' | 'Pending' | 'Error';
    trafficWeight: number;  // 0-100 流量权重
    replicas: number;
    pods: InferencePod[];
    config: VersionConfig;
    createdAt: string;
}

// 网关配置
export interface GatewayConfig {
    enabled: boolean;
    subpath?: string;
    rateLimit?: number;
    timeout?: number;
    authType?: 'none' | 'apiKey' | 'oauth';
}

// 推理服务
export interface InferenceService {
    id: string;
    name: string;
    group: string;
    status: 'Healthy' | 'Mixed' | 'Error' | 'Stopped';
    versions: InferenceVersion[];
    type: InferenceType;
    apiEndpoint: string;
    gatewayConfig: GatewayConfig;
    createdAt: string;
    user: string;
}

// 推理消息
export interface InferenceMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    images?: string[];
}

// 推理会话
export interface InferenceSession {
    id: string;
    serviceId: string;
    versionId?: string;
    mode: 'chat' | 'completion' | 'image';
    messages: InferenceMessage[];
    createdAt: string;
    updatedAt: string;
    title: string;
}

// 推理历史（单次推理记录）
export interface InferenceHistory {
    id: string;
    serviceId: string;
    versionId?: string;
    input: any;
    output: any;
    mode: 'chat' | 'completion' | 'image';
    timestamp: string;
    latency?: number;
    tokens?: {
        input: number;
        output: number;
    };
}

// ------------------------------------
// 统计与监控相关类型
// ------------------------------------

export type InferenceType = 'llm' | 'text' | 'image-gen' | 'image-classification' | 'vision' | 'object-detection' | 'audio' | 'embedding' | 'custom';

export interface UsageMetric {
    label: string;
    value: string | number;
    unit: string;
    color: string;
}

// 具体的调用记录类型
export interface BaseRecentCall {
    key: string;
    time: string;
    requestId: string;
    cost: number;
}

export interface LlmRecentCall extends BaseRecentCall {
    prompt: number;
    completion: number;
    total: number;
}

export interface ImageGenRecentCall extends BaseRecentCall {
    size: string;
    n: number;
}

export interface AudioRecentCall extends BaseRecentCall {
    duration: string;
    format: string;
}

export interface VisionRecentCall extends BaseRecentCall {
    count: number;
    resolution: string;
}

export interface ObjectDetectionRecentCall extends BaseRecentCall {
    objectsDetected: number;
    confidence: string;
}

export type RecentCallItem = LlmRecentCall | ImageGenRecentCall | AudioRecentCall | VisionRecentCall | ObjectDetectionRecentCall;

export interface ApiKeyUsageData {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'inactive';
    createdAt: string;
    lastUsed: string;
    totalCalls: number;
    // 不同类型的特定用量统计
    usage: Record<string, number>;
    dailyUsage: Record<string, any>[];
    recentCalls: RecentCallItem[];
    metrics: {
        main: UsageMetric;
        sub1: UsageMetric;
        sub2: UsageMetric;
        cost: UsageMetric;
    };
}
