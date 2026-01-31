
import React from 'react';
import { Modal, Tag, Badge, Progress, Table, Tooltip } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, DesktopOutlined, ThunderboltOutlined } from '@ant-design/icons';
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

    const columns = [
        {
            title: '节点名称',
            dataIndex: 'name',
            key: 'name',
            width: 180,
            render: (text: string) => <div className="font-semibold text-gray-800">{text}</div>,
        },
        {
            title: 'IP地址',
            dataIndex: 'ip',
            key: 'ip',
            width: 140,
            render: (text: string) => <div className="text-gray-600 font-mono">{text}</div>,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            render: (status: string) => (
                <Badge
                    status={status === 'Ready' ? 'success' : 'error'}
                    text={status === 'Ready' ? '就绪' : '未就绪'}
                />
            )
        },
        {
            title: '匹配结果',
            key: 'eligibility',
            width: 100,
            render: (_: unknown, record: NodeInfo) => {
                const isEligible = checkEligibility(record);
                return isEligible ? (
                    <Tag color="success" icon={<CheckCircleOutlined />}>符合</Tag>
                ) : (
                    <Tag color="error" icon={<CloseCircleOutlined />}>不符合</Tag>
                );
            }
        },
        {
            title: '资源使用',
            key: 'resources',
            render: (_: unknown, record: NodeInfo) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {/* CPU */}
                    {(() => {
                        const freeCpu = getFree(record, 'cpu');
                        const cpuRes = record.resources.find(r => r.type === 'cpu');
                        const totalCpu = cpuRes ? cpuRes.total : 0;
                        const isLow = freeCpu < required.cpu;

                        return (
                            <div style={{ fontSize: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span className="text-gray-600">cpu</span>
                                    <span>
                                        <span className={isLow ? "text-red-500 font-bold" : "text-gray-700"}>{freeCpu}/{totalCpu} Cores</span>
                                        {totalCpu > 0 && <span className="ml-2 text-gray-400">{Math.round(((totalCpu - freeCpu) / totalCpu) * 100)}%</span>}
                                    </span>
                                </div>
                                <Progress
                                    percent={totalCpu > 0 ? ((totalCpu - freeCpu) / totalCpu) * 100 : 0}
                                    size="small"
                                    strokeColor={isLow ? "#ff4d4f" : "#108ee9"}
                                    trailColor="#e5e7eb"
                                    showInfo={false}
                                />
                            </div>
                        );
                    })()}

                    {/* Memory */}
                    {(() => {
                        const freeMem = getFree(record, 'memory');
                        const memRes = record.resources.find(r => r.type === 'memory');
                        const totalMem = memRes ? memRes.total : 0;
                        const isLow = freeMem < required.memory;

                        return (
                            <div style={{ fontSize: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span className="text-gray-600">memory</span>
                                    <span>
                                        <span className={isLow ? "text-red-500 font-bold" : "text-gray-700"}>{freeMem}/{totalMem} GiB</span>
                                        {totalMem > 0 && <span className="ml-2 text-gray-400">{Math.round(((totalMem - freeMem) / totalMem) * 100)}%</span>}
                                    </span>
                                </div>
                                <Progress
                                    percent={totalMem > 0 ? ((totalMem - freeMem) / totalMem) * 100 : 0}
                                    size="small"
                                    strokeColor={isLow ? "#ff4d4f" : "#108ee9"}
                                    trailColor="#e5e7eb"
                                    showInfo={false}
                                />
                            </div>
                        );
                    })()}

                    {/* GPU */}
                    {(() => {
                        const gpuRes = record.resources.find(r => r.type.includes('.com/') || r.type.includes('GPU'));
                        if (!gpuRes) return null;

                        const freeGpu = getFree(record, 'gpu', required.acceleratorModel);
                        const totalGpu = gpuRes.total;
                        const isLow = required.gpu > 0 && freeGpu < required.gpu;
                        const isModelMismatch = required.acceleratorModel && gpuRes.model !== required.acceleratorModel && gpuRes.type !== required.acceleratorModel;

                        return (
                            <div style={{ fontSize: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span className="text-gray-600">{gpuRes.type} {gpuRes.model}</span>
                                    <span>
                                        <span className={isLow || isModelMismatch ? "text-red-500 font-bold" : "text-gray-700"}>{freeGpu}/{totalGpu} Cards</span>
                                        {totalGpu > 0 && <span className="ml-2 text-gray-400">{Math.round(((totalGpu - freeGpu) / totalGpu) * 100)}%</span>}
                                    </span>
                                </div>
                                <Tooltip title={isModelMismatch ? `型号不匹配 (需 ${required.acceleratorModel})` : (isLow ? `数量不足 (需 ${required.gpu})` : '')}>
                                    <Progress
                                        percent={totalGpu > 0 ? ((totalGpu - freeGpu) / totalGpu) * 100 : 0}
                                        size="small"
                                        strokeColor={(isLow || isModelMismatch) ? "#ff4d4f" : "#52c41a"}
                                        trailColor="#e5e7eb"
                                        showInfo={false}
                                    />
                                </Tooltip>
                            </div>
                        );
                    })()}
                </div>
            )
        }
    ];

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
            width={1200}
            footer={null}
            bodyStyle={{ padding: '20px 24px' }}
        >
            {/* 资源需求说明 */}
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                <div className="flex items-center justify-between">
                    <div className="text-gray-600 flex items-center gap-2">
                        <span className="font-medium text-gray-700">当前资源需求：</span>
                        <Tag color="blue" className="mr-0">CPU: {required.cpu} 核</Tag>
                        <Tag color="cyan" className="mr-0">内存: {required.memory} GiB</Tag>
                        {required.gpu > 0 && (
                            <Tag color="purple" className="mr-0">GPU: {required.gpu} 卡{required.acceleratorModel ? ` (${required.acceleratorModel})` : ''}</Tag>
                        )}
                    </div>
                    <div className="text-sm">
                        <span className="text-gray-500">符合条件：</span>
                        <span className="font-bold text-tech-blue ml-1">{eligibleCount}</span>
                        <span className="text-gray-400"> / {nodes.length} 节点</span>
                    </div>
                </div>
            </div>

            <Table
                dataSource={sortedNodes}
                columns={columns}
                rowKey="name"
                pagination={false}
                size="middle"
                className="border border-gray-100 rounded-lg overflow-hidden"
                rowClassName={(record) => !checkEligibility(record) ? 'bg-gray-50 opacity-60' : ''}
            />
        </Modal>
    );
};
export default NodeEligibilityList;

