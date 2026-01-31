import React from 'react';
import { Modal, Tag, Badge, Progress } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, DesktopOutlined } from '@ant-design/icons';
import type { NodeInfo } from '../../types/resource';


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

    const eligibleCount = sortedNodes.filter(n => checkEligibility(n)).length;

    return (
        <Modal
            title={
                <span className="flex items-center gap-2">
                    <DesktopOutlined className="text-tech-blue" />
                    可用节点 (Available Nodes)
                </span>
            }
            open={open}
            onCancel={onClose}
            width={1100}
            footer={null}
            bodyStyle={{ padding: '20px 24px' }}
        >
            {/* 资源需求说明 */}
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                <div className="flex items-center justify-between">
                    <div className="text-gray-600">
                        <span className="font-medium text-gray-700">当前资源需求：</span>
                        <Tag color="blue" className="ml-2">CPU: {required.cpu} 核</Tag>
                        <Tag color="cyan">内存: {required.memory} GiB</Tag>
                        {required.gpu > 0 && (
                            <Tag color="purple">GPU: {required.gpu} 卡{required.acceleratorModel ? ` (${required.acceleratorModel})` : ''}</Tag>
                        )}
                    </div>
                    <div className="text-sm">
                        <span className="text-gray-500">符合条件：</span>
                        <span className="font-bold text-tech-blue ml-1">{eligibleCount}</span>
                        <span className="text-gray-400"> / {nodes.length} 节点</span>
                    </div>
                </div>
            </div>

            {/* 节点卡片列表 */}
            <div className="grid grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                {sortedNodes.map(node => {
                    const isEligible = checkEligibility(node);
                    const freeCpu = getFree(node, 'cpu');
                    const totalCpu = freeCpu + (node.resources.find(r => r.type === 'cpu')?.used || 0);
                    const freeMem = getFree(node, 'memory');
                    const totalMem = freeMem + (node.resources.find(r => r.type === 'memory')?.used || 0);
                    const gpuRes = node.resources.find(r => r.type.includes('.com/') || r.type.includes('GPU'));
                    const freeGpu = gpuRes ? gpuRes.total - gpuRes.used : 0;
                    const totalGpu = gpuRes ? gpuRes.total : 0;

                    const isCpuLow = freeCpu < required.cpu;
                    const isMemLow = freeMem < required.memory;
                    const isGpuLow = required.gpu > 0 && freeGpu < required.gpu;

                    return (
                        <div
                            key={node.name}
                            className={`p-5 rounded-xl border-2 transition-all ${isEligible
                                ? 'border-blue-200 bg-gradient-to-br from-blue-50/50 to-white shadow-sm'
                                : 'border-gray-200 bg-gray-50/50 opacity-70'
                                }`}
                        >
                            {/* 节点头部 */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isEligible ? 'bg-blue-100 text-tech-blue' : 'bg-gray-200 text-gray-500'
                                        }`}>
                                        <DesktopOutlined className="text-lg" />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-800">{node.name}</div>
                                        <Badge
                                            status={node.status === 'Ready' ? 'success' : 'error'}
                                            text={<span className="text-xs text-gray-500">{node.status === 'Ready' ? '就绪' : '未就绪'}</span>}
                                        />
                                    </div>
                                </div>
                                {isEligible ? (
                                    <Tag color="blue" icon={<CheckCircleOutlined />} className="m-0">符合条件</Tag>
                                ) : (
                                    <Tag color="default" icon={<CloseCircleOutlined />} className="m-0">不符合</Tag>
                                )}
                            </div>

                            {/* 资源使用情况 */}
                            <div className="space-y-3">
                                {/* CPU */}
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-600">CPU</span>
                                        <span>
                                            <span className={isCpuLow ? "text-red-500 font-bold" : "text-gray-700 font-medium"}>{freeCpu}</span>
                                            <span className="text-gray-400"> / {totalCpu} 核</span>
                                        </span>
                                    </div>
                                    <Progress
                                        percent={totalCpu > 0 ? ((totalCpu - freeCpu) / totalCpu) * 100 : 0}
                                        size="small"
                                        strokeColor={isCpuLow ? "#ff4d4f" : "#1890ff"}
                                        trailColor="#e5e7eb"
                                        showInfo={false}
                                    />
                                </div>

                                {/* Memory */}
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-600">内存</span>
                                        <span>
                                            <span className={isMemLow ? "text-red-500 font-bold" : "text-gray-700 font-medium"}>{freeMem}</span>
                                            <span className="text-gray-400"> / {totalMem} GiB</span>
                                        </span>
                                    </div>
                                    <Progress
                                        percent={totalMem > 0 ? ((totalMem - freeMem) / totalMem) * 100 : 0}
                                        size="small"
                                        strokeColor={isMemLow ? "#ff4d4f" : "#52c41a"}
                                        trailColor="#e5e7eb"
                                        showInfo={false}
                                    />
                                </div>

                                {/* GPU */}
                                {gpuRes && (
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-600">
                                                GPU <span className="text-xs text-gray-400">({gpuRes.model})</span>
                                            </span>
                                            <span>
                                                <span className={isGpuLow ? "text-red-500 font-bold" : "text-gray-700 font-medium"}>{freeGpu}</span>
                                                <span className="text-gray-400"> / {totalGpu} 卡</span>
                                            </span>
                                        </div>
                                        <Progress
                                            percent={totalGpu > 0 ? ((totalGpu - freeGpu) / totalGpu) * 100 : 0}
                                            size="small"
                                            strokeColor={isGpuLow ? "#ff4d4f" : "#722ed1"}
                                            trailColor="#e5e7eb"
                                            showInfo={false}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </Modal>
    );
};
export default NodeEligibilityList;

