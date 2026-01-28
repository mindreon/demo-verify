
export type NodeStatus = 'Ready' | 'NotReady' | 'Unknown';

export interface NodeLabel {
    key: string;
    value: string;
}

export interface NodeInfo {
    name: string;
    ip: string;
    status: NodeStatus;
    labels: NodeLabel[];
    resources: ResourceQuota[];
}

export type ResourceType = 'cpu' | 'memory' | string;

export interface ResourceQuota {
    type: ResourceType;
    model?: string; // e.g., "A100", "910B"
    total: number;
    used: number;
    unit: string; // "Cores", "GiB", "Cards"
}

export interface ResourcePool {
    id: string;
    name: string;
    description?: string;
    quotas: ResourceQuota[];
}
