import React, { useState } from 'react';
import { Modal, Input, Tabs, Tag, Space, Checkbox, Typography, Empty } from 'antd';
import {
    SearchOutlined, ContainerOutlined, GlobalOutlined, UserOutlined,
    CheckCircleOutlined, DownloadOutlined, StarOutlined, ClockCircleOutlined,
    RightOutlined
} from '@ant-design/icons';
import {
    mockImages, platformImages, personalImages, imageFilterConfig, archColors,
    type ImageInfo
} from '../../data/mockImages';
import ButtonPro from '../base/ButtonPro';

const { Paragraph } = Typography;

interface ImageSelectorProps {
    value?: string;
    onChange?: (value: string) => void;
}

const ImageSelector: React.FC<ImageSelectorProps> = ({ value, onChange }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'platform' | 'personal'>('all');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedArch, setSelectedArch] = useState<string[]>([]);

    // 找到当前选中的镜像
    const selectedImage = mockImages.find(img => value === `${img.name}:${img.version}`);

    const handleOpen = () => {
        setIsModalOpen(true);
    };

    const handleSelect = (img: ImageInfo) => {
        onChange?.(`${img.name}:${img.version}`);
        setIsModalOpen(false);
    };

    // 根据 Tab 获取镜像源
    const getImagesByTab = (): ImageInfo[] => {
        switch (activeTab) {
            case 'platform': return platformImages;
            case 'personal': return personalImages;
            default: return mockImages;
        }
    };

    // 筛选镜像
    const filteredImages = getImagesByTab().filter(img => {
        const matchSearch = img.name.toLowerCase().includes(searchText.toLowerCase()) ||
            (img.description?.toLowerCase().includes(searchText.toLowerCase()));
        const matchCategories = selectedCategories.length === 0 ||
            img.categories.some(c => selectedCategories.includes(c));
        const matchArch = selectedArch.length === 0 ||
            img.architectures.some(a => selectedArch.includes(a));
        return matchSearch && matchCategories && matchArch;
    });

    const clearFilters = () => {
        setSelectedCategories([]);
        setSelectedArch([]);
        setSearchText('');
    };

    const hasFilters = selectedCategories.length > 0 || selectedArch.length > 0;

    return (
        <div>
            {/* 选中状态显示 */}
            <div
                className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
                onClick={handleOpen}
            >
                {selectedImage ? (
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center text-xl flex-shrink-0">
                            {selectedImage.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-800">{selectedImage.name}:{selectedImage.version}</span>
                                {selectedImage.source === 'personal' && (
                                    <Tag color="purple" variant="filled" className="text-xs px-1.5 py-0 m-0">我的</Tag>
                                )}
                            </div>
                            <div className="text-xs text-gray-400 truncate">{selectedImage.description}</div>
                        </div>
                        <div className="flex gap-1">
                            {selectedImage.architectures.slice(0, 2).map(arch => (
                                <Tag key={arch} color={archColors[arch]} variant="filled" className="text-xs px-1.5 py-0 m-0">
                                    {arch}
                                </Tag>
                            ))}
                        </div>
                        <RightOutlined className="text-gray-400" />
                    </div>
                ) : (
                    <div className="flex items-center justify-between text-gray-400">
                        <span className="flex items-center gap-2">
                            <ContainerOutlined />
                            点击选择镜像
                        </span>
                        <RightOutlined />
                    </div>
                )}
            </div>

            {/* 镜像选择弹窗 */}
            <Modal
                title={
                    <span className="flex items-center gap-2">
                        <ContainerOutlined className="text-tech-blue" />
                        选择镜像
                    </span>
                }
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={1200}
                bodyStyle={{ padding: 0 }}
            >
                <div className="flex h-[650px]">
                    {/* 左侧筛选器 */}
                    <div className="w-56 border-r border-gray-100 p-4 bg-gray-50/50 overflow-y-auto flex-shrink-0">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-sm font-medium text-gray-700">筛选</span>
                            {hasFilters && (
                                <a className="text-xs text-blue-500 cursor-pointer" onClick={clearFilters}>
                                    清除
                                </a>
                            )}
                        </div>

                        <div className="mb-4">
                            <div className="text-xs text-gray-500 mb-2">分类</div>
                            <Checkbox.Group
                                value={selectedCategories}
                                onChange={v => setSelectedCategories(v as string[])}
                                className="flex flex-col gap-1"
                            >
                                {imageFilterConfig.categories.map(cat => (
                                    <Checkbox key={cat.value} value={cat.value}>
                                        <span className="text-xs">{cat.label}</span>
                                    </Checkbox>
                                ))}
                            </Checkbox.Group>
                        </div>

                        <div>
                            <div className="text-xs text-gray-500 mb-2">架构</div>
                            <Checkbox.Group
                                value={selectedArch}
                                onChange={v => setSelectedArch(v as string[])}
                                className="flex flex-col gap-1"
                            >
                                {imageFilterConfig.architectures.map(arch => (
                                    <Checkbox key={arch.value} value={arch.value}>
                                        <span className="text-xs">{arch.label}</span>
                                    </Checkbox>
                                ))}
                            </Checkbox.Group>
                        </div>
                    </div>

                    {/* 右侧内容区 */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {/* 搜索栏 + Tab */}
                        <div className="p-4 border-b border-gray-100">
                            <Input
                                placeholder="搜索镜像名称或描述..."
                                prefix={<SearchOutlined className="text-gray-400" />}
                                value={searchText}
                                onChange={e => setSearchText(e.target.value)}
                                allowClear
                                className="mb-3"
                            />
                            <Tabs
                                activeKey={activeTab}
                                onChange={(key) => setActiveTab(key as typeof activeTab)}
                                size="small"
                                items={[
                                    {
                                        key: 'all',
                                        label: (
                                            <span className="text-xs flex items-center gap-1">
                                                <ContainerOutlined />
                                                全部 <Tag className="m-0 scale-90">{mockImages.length}</Tag>
                                            </span>
                                        ),
                                    },
                                    {
                                        key: 'platform',
                                        label: (
                                            <span className="text-xs flex items-center gap-1">
                                                <GlobalOutlined />
                                                平台镜像 <Tag className="m-0 scale-90">{platformImages.length}</Tag>
                                            </span>
                                        ),
                                    },
                                    {
                                        key: 'personal',
                                        label: (
                                            <span className="text-xs flex items-center gap-1">
                                                <UserOutlined />
                                                我的镜像 <Tag color="purple" className="m-0 scale-90">{personalImages.length}</Tag>
                                            </span>
                                        ),
                                    },
                                ]}
                            />
                        </div>

                        {/* 镜像列表 */}
                        <div className="flex-1 overflow-y-auto p-4">
                            {filteredImages.length === 0 ? (
                                <Empty description="没有找到匹配的镜像" className="mt-20" />
                            ) : (
                                <div className="space-y-2">
                                    {filteredImages.map(img => {
                                        const isSelected = value === `${img.name}:${img.version}`;
                                        return (
                                            <div
                                                key={img.id}
                                                className={`border rounded-lg p-4 cursor-pointer transition-all ${isSelected
                                                    ? 'border-blue-400 bg-blue-50/50 shadow-sm'
                                                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                                                    }`}
                                                onClick={() => handleSelect(img)}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center text-xl flex-shrink-0">
                                                        {img.icon}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-medium text-gray-800">{img.name}</span>
                                                            <Tag variant="filled" className="text-xs px-1.5 py-0 m-0 bg-gray-100">
                                                                {img.version}
                                                            </Tag>
                                                            {img.source === 'personal' && (
                                                                <Tag color="purple" variant="filled" className="text-xs px-1.5 py-0 m-0">
                                                                    <UserOutlined className="mr-0.5" />我的
                                                                </Tag>
                                                            )}
                                                            {isSelected && (
                                                                <CheckCircleOutlined className="text-blue-500 ml-auto" />
                                                            )}
                                                        </div>
                                                        <Paragraph
                                                            className="text-xs text-gray-500 mb-2 !mb-2"
                                                            ellipsis={{ rows: 1 }}
                                                        >
                                                            {img.description}
                                                        </Paragraph>
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex gap-1">
                                                                {img.architectures.map(arch => (
                                                                    <Tag
                                                                        key={arch}
                                                                        color={archColors[arch]}
                                                                        variant="filled"
                                                                        className="text-xs px-1.5 py-0 m-0"
                                                                    >
                                                                        {arch}
                                                                    </Tag>
                                                                ))}
                                                            </div>
                                                            <Space className="text-xs text-gray-400 ml-auto">
                                                                {img.pulls && (
                                                                    <span className="flex items-center gap-0.5">
                                                                        <DownloadOutlined /> {img.pulls}
                                                                    </span>
                                                                )}
                                                                {img.stars && (
                                                                    <span className="flex items-center gap-0.5">
                                                                        <StarOutlined /> {img.stars}
                                                                    </span>
                                                                )}
                                                                {img.updated && (
                                                                    <span className="flex items-center gap-0.5">
                                                                        <ClockCircleOutlined /> {img.updated}
                                                                    </span>
                                                                )}
                                                            </Space>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* 底部提示 */}
                        <div className="p-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-400 flex justify-between items-center">
                            <span>显示 {filteredImages.length} 个镜像</span>
                            <ButtonPro type="link" size="small" onClick={() => setIsModalOpen(false)}>
                                取消
                            </ButtonPro>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default ImageSelector;
