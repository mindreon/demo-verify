import type { NodeInfo, ResourcePool } from '../types/resource';

export const mockNodes: NodeInfo[] = [
    {
        name: 'worker-node-01',
        ip: '192.168.1.101',
        status: 'Ready',
        labels: [
            { key: 'kubernetes.io/hostname', value: 'worker-node-01' },
            { key: 'accelerator', value: 'nvidia-tesla-v100' },
            { key: 'region', value: 'us-east-1' },
        ],
        resources: [
            { type: 'cpu', total: 64, used: 40, unit: 'Cores' },
            { type: 'memory', total: 256, used: 128, unit: 'GiB' },
            { type: 'nvidia.com/gpu', model: 'Tesla V100', total: 4, used: 2, unit: 'Cards' },
        ],
    },
    {
        name: 'worker-node-02',
        ip: '192.168.1.102',
        status: 'Ready',
        labels: [
            { key: 'kubernetes.io/hostname', value: 'worker-node-02' },
            { key: 'accelerator', value: 'huawei-ascend-910' },
            { key: 'region', value: 'us-east-1' },
        ],
        resources: [
            { type: 'cpu', total: 96, used: 10, unit: 'Cores' },
            { type: 'memory', total: 512, used: 64, unit: 'GiB' },
            { type: 'huawei.com/Ascend910', model: 'Ascend 910', total: 8, used: 0, unit: 'Cards' },
        ],
    },
    {
        name: 'worker-node-03',
        ip: '192.168.1.103',
        status: 'NotReady',
        labels: [
            { key: 'kubernetes.io/hostname', value: 'worker-node-03' },
            { key: 'role', value: 'cpu-worker' },
        ],
        resources: [
            { type: 'cpu', total: 32, used: 0, unit: 'Cores' },
            { type: 'memory', total: 128, used: 0, unit: 'GiB' },
        ],
    },
];

export const mockResourcePools: ResourcePool[] = [
    {
        id: 'pool-default',
        name: '默认资源池',
        description: '通用计算资源',
        quotas: [
            { type: 'cpu', total: 100, used: 45, unit: 'Cores' },
            { type: 'memory', total: 512, used: 128, unit: 'GiB' },
        ],
    },
    {
        id: 'pool-gpu-prod',
        name: 'GPU 生产资源池',
        description: '用于训练的高性能 NVIDIA GPU',
        quotas: [
            { type: 'cpu', total: 200, used: 150, unit: 'Cores' },
            { type: 'memory', total: 1024, used: 800, unit: 'GiB' },
            { type: 'nvidia.com/gpu', model: 'Tesla V100', total: 16, used: 12, unit: 'Cards' },
            { type: 'nvidia.com/gpu', model: 'A100', total: 8, used: 0, unit: 'Cards' },
        ],
    },
    {
        id: 'pool-ascend-dev',
        name: 'Ascend 开发资源池',
        description: '用于实验性任务的华为 Ascend 资源',
        quotas: [
            { type: 'cpu', total: 50, used: 10, unit: 'Cores' },
            { type: 'memory', total: 256, used: 40, unit: 'GiB' },
            { type: 'huawei.com/Ascend910', model: 'Ascend 910B', total: 8, used: 4, unit: 'Cards' },
        ],
    },
];
