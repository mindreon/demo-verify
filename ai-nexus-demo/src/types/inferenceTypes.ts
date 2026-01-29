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
