import React from 'react';
import { Modal, Table, Tag, Badge, Progress, Typography } from 'antd';
import type { NodeInfo } from '../../types/resource';

const { Text } = Typography;

interface NodeEligibilityListProps {
    open: boolean;
    onClose: () => void;
    nodes: NodeInfo[];
    required: {
        cpu: number;
        memory: number;
        gpu: number;
        acceleratorModel?: string;
    };
}

const NodeEligibilityList: React.FC<NodeEligibilityListProps> = ({ open, onClose, nodes, required }) => {
    // Helper to calculate free resources
    const getFree = (node: NodeInfo, type: string, model?: string) => {
        const res = node.resources.find(r =>
            r.type === type ||
            (type === 'gpu' && (r.type.includes('.com/') || r.type.includes('GPU')))
        );

        if (type === 'gpu' && model && res?.model !== model) {
            return 0;
        }

        return res ? res.total - res.used : 0;
    };

    // Check eligibility
    const checkEligibility = (node: NodeInfo) => {
        if (node.status !== 'Ready') return false;

        const freeCpu = getFree(node, 'cpu');
        const freeMem = getFree(node, 'memory');
        const freeGpu = getFree(node, 'gpu', required.acceleratorModel);

        if (freeCpu < required.cpu) return false;
        if (freeMem < required.memory) return false;
        if (required.gpu > 0) {
            const nodeGpuRes = node.resources.find(r => r.type.includes('.com/') || r.type.includes('GPU'));
            if (!nodeGpuRes) return false;
            if (required.acceleratorModel && nodeGpuRes.model !== required.acceleratorModel && nodeGpuRes.type !== required.acceleratorModel) return false;
            if (freeGpu < required.gpu) return false;
        }

        return true;
    };

    const sortedNodes = [...nodes].sort((a, b) => {
        const aEligible = checkEligibility(a);
        const bEligible = checkEligibility(b);
        if (aEligible && !bEligible) return -1;
        if (!aEligible && bEligible) return 1;
        return 0;
    });

    const columns = [
        {
            title: '节点名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: NodeInfo) => (
                <div>
                    <Text strong>{text}</Text>
                    {checkEligibility(record) && <Tag color="blue" className="ml-2">符合条件</Tag>}
                </div>
            ),
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Badge
                    status={status === 'Ready' ? 'success' : 'error'}
                    text={status === 'Ready' ? '就绪' : '未就绪'}
                />
            ),
        },
        {
            title: '资源使用 (Free / Total)',
            key: 'resources',
            render: (_: any, record: NodeInfo) => {
                const freeCpu = getFree(record, 'cpu');
                const totalCpu = getFree(record, 'cpu') + (record.resources.find(r => r.type === 'cpu')?.used || 0);
                const freeMem = getFree(record, 'memory');
                const totalMem = getFree(record, 'memory') + (record.resources.find(r => r.type === 'memory')?.used || 0);
                const gpuRes = record.resources.find(r => r.type.includes('.com/') || r.type.includes('GPU'));
                const freeGpu = gpuRes ? gpuRes.total - gpuRes.used : 0;
                const totalGpu = gpuRes ? gpuRes.total : 0;

                const isCpuLow = freeCpu < required.cpu;
                const isMemLow = freeMem < required.memory;
                const isGpuLow = required.gpu > 0 && freeGpu < required.gpu;

                return (
                    <div className="space-y-2 text-xs">
                        <div>
                            <div className="flex justify-between">
                                <span>CPU</span>
                                <span><span className={isCpuLow ? "text-red-500 font-bold" : ""}>{freeCpu}</span> / {totalCpu}</span>
                            </div>
                            <Progress percent={(freeCpu / totalCpu) * 100} size="small" strokeColor={isCpuLow ? "#ff4d4f" : "#1890ff"} showInfo={false} />
                        </div>
                        <div>
                            <div className="flex justify-between">
                                <span>Mem</span>
                                <span><span className={isMemLow ? "text-red-500 font-bold" : ""}>{freeMem}</span> / {totalMem} GiB</span>
                            </div>
                            <Progress percent={(freeMem / totalMem) * 100} size="small" strokeColor={isMemLow ? "#ff4d4f" : "#1890ff"} showInfo={false} />
                        </div>
                        {gpuRes && (
                            <div>
                                <div className="flex justify-between">
                                    <span>GPU ({gpuRes.model})</span>
                                    <span><span className={isGpuLow ? "text-red-500 font-bold" : ""}>{freeGpu}</span> / {totalGpu}</span>
                                </div>
                                <Progress percent={(freeGpu / totalGpu) * 100} size="small" strokeColor={isGpuLow ? "#ff4d4f" : "#722ed1"} showInfo={false} />
                            </div>
                        )}
                    </div>
                )
            }
        }
    ];

    return (
        <Modal
            title="可用节点 (Available Nodes)"
            open={open}
            onCancel={onClose}
            width={800}
            footer={null}
        >
            <div className="mb-4 text-gray-500 text-sm">
                根据当前填写的资源需求 (CPU: {required.cpu}, Memory: {required.memory}GiB, GPU: {required.gpu}), 只有满足条件的节点可以进行调度。
            </div>
            <Table
                dataSource={sortedNodes}
                columns={columns}
                rowKey="name"
                pagination={false}
                rowClassName={(record) => !checkEligibility(record) ? "bg-gray-50 opacity-60" : "bg-blue-50/10"}
            />
        </Modal>
    );
};
export default NodeEligibilityList;
