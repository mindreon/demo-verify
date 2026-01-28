import React, { useState } from 'react';
import { Button, Modal, Row, Col } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import ResourcePoolCard from '../common/ResourcePoolCard';
import { mockResourcePools } from '../../data/mockResources';

interface ResourcePoolSelectorProps {
    value?: string;
    onChange?: (value: string) => void;
    // Controlled modal state
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

const ResourcePoolSelector: React.FC<ResourcePoolSelectorProps> = ({ value, onChange, open, onOpenChange }) => {
    const [internalOpen, setInternalOpen] = useState(false);

    // Use controlled state if provided, otherwise internal
    const isModalOpen = open !== undefined ? open : internalOpen;
    const handleOpenChange = (newOpen: boolean) => {
        if (onOpenChange) {
            onOpenChange(newOpen);
        } else {
            setInternalOpen(newOpen);
        }
    };

    const selectedPool = mockResourcePools.find(p => p.id === value);

    const handleSelect = (poolId: string) => {
        onChange?.(poolId);
        handleOpenChange(false);
    };

    return (
        <div>
            {selectedPool ? (
                <div onClick={() => handleOpenChange(true)}>
                    <ResourcePoolCard
                        pool={selectedPool}
                        hoverable={true}
                        selected={true}
                    />
                </div>
            ) : (
                <Button type="dashed" block icon={<PlusOutlined />} onClick={() => handleOpenChange(true)} className="h-[60px]">
                    选择资源池 (Select Resource Pool)
                </Button>
            )}

            <Modal
                title="选择计算资源池"
                open={isModalOpen}
                onCancel={() => handleOpenChange(false)}
                width={1000}
                footer={null}
            >
                <div className="py-4">
                    <Row gutter={[16, 16]}>
                        {mockResourcePools.map((pool) => (
                            <Col span={12} key={pool.id}>
                                <ResourcePoolCard
                                    pool={pool}
                                    selected={pool.id === value}
                                    onClick={() => handleSelect(pool.id)}
                                />
                            </Col>
                        ))}
                    </Row>
                </div>
            </Modal>
        </div>
    );
};

export default ResourcePoolSelector;
