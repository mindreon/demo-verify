import React, { useState } from 'react';
import {
    Tag, Space, Typography, Input, Tabs, List, Descriptions, Breadcrumb, Row, Col,
    Checkbox, Collapse, Modal, Form, Upload, message, Select, Tooltip
} from 'antd';
import {
    CloudUploadOutlined, SearchOutlined, ContainerOutlined, StarOutlined,
    DownloadOutlined, CopyOutlined, CheckCircleOutlined,
    ClockCircleOutlined, TagOutlined
} from '@ant-design/icons';
import { Link, Routes, Route, useParams, useNavigate } from 'react-router-dom';
import ButtonPro from '../components/base/ButtonPro';
import CardPro from '../components/base/CardPro';

const { Paragraph, Text } = Typography;

// Mock Data - 镜像列表（添加架构信息）
const images = [
    {
        key: '1',
        name: 'pytorch',
        official: true,
        publisher: 'PyTorch',
        description: 'PyTorch is a deep learning framework that puts Python first.',
        pulls: '10M+',
        stars: 2425,
        updated: '3 days ago',
        categories: ['AI/ML', 'Deep Learning'],
        icon: '🔥',
        architectures: ['amd64', 'arm64'],
        type: 'IMAGE'
    },
    {
        key: '2',
        name: 'tensorflow',
        official: true,
        publisher: 'Google',
        description: 'TensorFlow is an open source machine learning framework.',
        pulls: '50M+',
        stars: 21171,
        updated: '5 hours ago',
        categories: ['AI/ML', 'Deep Learning'],
        icon: '🧠',
        architectures: ['amd64', 'arm64', 'arm/v7'],
        type: 'IMAGE'
    },
    {
        key: '3',
        name: 'nvidia/cuda',
        official: false,
        publisher: 'NVIDIA',
        description: 'CUDA is a parallel computing platform and programming model.',
        pulls: '100M+',
        stars: 3460,
        updated: '7 days ago',
        categories: ['GPU', 'Computing'],
        icon: '💚',
        architectures: ['amd64'],
        type: 'IMAGE'
    },
    {
        key: '4',
        name: 'python',
        official: true,
        publisher: 'Python',
        description: 'Python is an interpreted, high-level programming language.',
        pulls: '1B+',
        stars: 11455,
        updated: '3 days ago',
        categories: ['Languages', 'Base'],
        icon: '🐍',
        architectures: ['amd64', 'arm64', 'arm/v7', 's390x', 'ppc64le'],
        type: 'IMAGE'
    },
    {
        key: '5',
        name: 'jupyter/datascience-notebook',
        official: false,
        publisher: 'Jupyter',
        description: 'Jupyter Notebook stack with data science libraries pre-installed.',
        pulls: '5M+',
        stars: 13515,
        updated: '1 day ago',
        categories: ['AI/ML', 'Data Science'],
        icon: '📓',
        architectures: ['amd64', 'arm64'],
        type: 'IMAGE'
    },
    {
        key: '6',
        name: 'huggingface/transformers',
        official: false,
        publisher: 'Hugging Face',
        description: 'State-of-the-art NLP for PyTorch, TensorFlow, and JAX.',
        pulls: '8M+',
        stars: 14768,
        updated: '1 day ago',
        categories: ['AI/ML', 'NLP'],
        icon: '🤗',
        architectures: ['amd64', 'arm64'],
        type: 'IMAGE'
    },
    {
        key: '7',
        name: 'ubuntu',
        official: true,
        publisher: 'Canonical',
        description: 'Ubuntu is a Debian-based Linux operating system based on free software.',
        pulls: '1B+',
        stars: 17773,
        updated: '12 days ago',
        categories: ['Operating Systems', 'Base'],
        icon: '🐧',
        architectures: ['amd64', 'arm64', 'arm/v7', 's390x', 'ppc64le', 'riscv64'],
        type: 'IMAGE'
    },
    {
        key: '8',
        name: 'vllm/vllm-openai',
        official: false,
        publisher: 'vLLM',
        description: 'High-throughput LLM serving engine with OpenAI-compatible API.',
        pulls: '2M+',
        stars: 8532,
        updated: '2 days ago',
        categories: ['AI/ML', 'LLM'],
        icon: '⚡',
        architectures: ['amd64'],
        type: 'IMAGE'
    },
    {
        key: '9',
        name: 'ollama/ollama',
        official: false,
        publisher: 'Ollama',
        description: 'Get up and running with large language models locally.',
        pulls: '15M+',
        stars: 12456,
        updated: '1 day ago',
        categories: ['AI/ML', 'LLM'],
        icon: '🦙',
        architectures: ['amd64', 'arm64'],
        type: 'IMAGE'
    },
];

// Mock Data - 镜像标签（添加架构信息）
const imageTags: { [key: string]: { tag: string; size: string; updated: string; digest: string; architectures: string[] }[] } = {
    '1': [
        { tag: 'latest', size: '5.2GB', updated: '3 days ago', digest: 'sha256:abc123...', architectures: ['amd64', 'arm64'] },
        { tag: '2.1.0-cuda11.8', size: '8.1GB', updated: '1 week ago', digest: 'sha256:def456...', architectures: ['amd64'] },
        { tag: '2.0.1-cpu', size: '2.8GB', updated: '2 weeks ago', digest: 'sha256:ghi789...', architectures: ['amd64', 'arm64'] },
        { tag: 'nightly', size: '5.5GB', updated: '1 day ago', digest: 'sha256:jkl012...', architectures: ['amd64'] },
    ],
    '2': [
        { tag: 'latest', size: '4.8GB', updated: '5 hours ago', digest: 'sha256:tf1234...', architectures: ['amd64', 'arm64', 'arm/v7'] },
        { tag: '2.15.0-gpu', size: '7.2GB', updated: '3 days ago', digest: 'sha256:tf5678...', architectures: ['amd64'] },
        { tag: '2.14.0', size: '4.5GB', updated: '1 month ago', digest: 'sha256:tf9012...', architectures: ['amd64', 'arm64'] },
    ],
};

// 筛选器配置
const filterConfig = {
    categories: [
        { label: 'AI/ML', value: 'AI/ML' },
        { label: 'Deep Learning', value: 'Deep Learning' },
        { label: 'NLP', value: 'NLP' },
        { label: 'Operating Systems', value: 'Operating Systems' },
        { label: 'Languages', value: 'Languages' },
        { label: 'GPU', value: 'GPU' },
        { label: 'LLM', value: 'LLM' },
    ],
    architectures: [
        { label: 'amd64', value: 'amd64' },
        { label: 'arm64', value: 'arm64' },
        { label: 'arm/v7', value: 'arm/v7' },
        { label: 's390x', value: 's390x' },
        { label: 'ppc64le', value: 'ppc64le' },
    ],
};

// 架构标签颜色映射
const archColors: { [key: string]: string } = {
    'amd64': 'blue',
    'arm64': 'green',
    'arm/v7': 'orange',
    's390x': 'purple',
    'ppc64le': 'cyan',
    'riscv64': 'magenta',
};

// 镜像卡片组件 - Docker Hub 风格
const ImageCard: React.FC<{ image: typeof images[0]; onClick: () => void }> = ({ image, onClick }) => (
    <div
        className="bg-white rounded-lg border border-gray-200 p-5 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all duration-200 h-full flex flex-col"
        onClick={onClick}
    >
        {/* 类型标签 */}
        <div className="text-xs text-gray-400 mb-2 flex items-center gap-2">
            <span>{image.type}</span>
            {image.architectures.length > 1 && (
                <span className="text-blue-500">• {image.architectures.length}+ ARCH</span>
            )}
        </div>

        {/* 头部：图标 + 名称 */}
        <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center text-xl flex-shrink-0">
                {image.icon}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800 hover:text-blue-600 truncate">{image.name}</span>
                    {image.official && (
                        <Tooltip title="Docker Official Image">
                            <CheckCircleOutlined className="text-blue-500 flex-shrink-0" />
                        </Tooltip>
                    )}
                </div>
                <div className="text-xs text-blue-500">{image.publisher}</div>
            </div>
        </div>

        {/* 描述 */}
        <Paragraph
            className="text-gray-600 text-sm flex-1 mb-4 !mb-4"
            ellipsis={{ rows: 2 }}
            style={{ marginBottom: 0 }}
        >
            {image.description}
        </Paragraph>

        {/* 架构标签 */}
        <div className="flex flex-wrap gap-1 mb-3">
            {image.architectures.slice(0, 3).map(arch => (
                <Tag key={arch} color={archColors[arch] || 'default'} bordered={false} className="text-xs px-2 py-0 m-0">
                    {arch}
                </Tag>
            ))}
            {image.architectures.length > 3 && (
                <Tag bordered={false} className="text-xs px-2 py-0 m-0 bg-gray-100">
                    +{image.architectures.length - 3}
                </Tag>
            )}
        </div>

        {/* 统计信息 */}
        <div className="flex items-center gap-4 text-xs text-gray-400 pt-3 border-t border-gray-100">
            <span className="flex items-center gap-1">
                <DownloadOutlined />
                <span>{image.pulls}</span>
            </span>
            <span className="flex items-center gap-1">
                <StarOutlined />
                <span>{image.stars.toLocaleString()}</span>
            </span>
            <span className="flex items-center gap-1 ml-auto">
                <ClockCircleOutlined />
                <span>{image.updated}</span>
            </span>
        </div>
    </div>
);

// 上传镜像弹窗
const UploadImageModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
    const [form] = Form.useForm();

    const handleSubmit = () => {
        form.validateFields().then(() => {
            message.success('镜像上传任务已提交');
            form.resetFields();
            onClose();
        });
    };

    return (
        <Modal
            title={<span><CloudUploadOutlined className="mr-2" />上传镜像</span>}
            open={open}
            onCancel={onClose}
            onOk={handleSubmit}
            okText="上传"
            cancelText="取消"
            width={600}
        >
            <Form form={form} layout="vertical" className="mt-4">
                <Form.Item
                    name="name"
                    label="镜像名称"
                    rules={[{ required: true, message: '请输入镜像名称' }]}
                >
                    <Input placeholder="例如: my-pytorch-image" />
                </Form.Item>

                <Form.Item
                    name="tag"
                    label="标签 (Tag)"
                    rules={[{ required: true, message: '请输入镜像标签' }]}
                >
                    <Input placeholder="例如: latest, v1.0.0" />
                </Form.Item>

                <Form.Item
                    name="architectures"
                    label="支持架构"
                    rules={[{ required: true, message: '请选择支持的架构' }]}
                >
                    <Checkbox.Group options={filterConfig.architectures.map(a => a.value)} />
                </Form.Item>

                <Form.Item
                    name="description"
                    label="描述"
                >
                    <Input.TextArea rows={3} placeholder="镜像描述信息" />
                </Form.Item>

                <Form.Item
                    name="source"
                    label="镜像来源"
                    rules={[{ required: true, message: '请选择镜像来源' }]}
                >
                    <Select placeholder="选择镜像来源">
                        <Select.Option value="dockerfile">从 Dockerfile 构建</Select.Option>
                        <Select.Option value="tar">上传 tar 文件</Select.Option>
                        <Select.Option value="registry">从其他仓库导入</Select.Option>
                    </Select>
                </Form.Item>

                <Form.Item
                    noStyle
                    shouldUpdate={(prev, cur) => prev.source !== cur.source}
                >
                    {({ getFieldValue }) => {
                        const source = getFieldValue('source');
                        if (source === 'dockerfile') {
                            return (
                                <Form.Item name="dockerfile" label="Dockerfile">
                                    <Upload.Dragger>
                                        <p className="ant-upload-drag-icon">
                                            <CloudUploadOutlined />
                                        </p>
                                        <p className="ant-upload-text">点击或拖拽上传 Dockerfile</p>
                                    </Upload.Dragger>
                                </Form.Item>
                            );
                        }
                        if (source === 'tar') {
                            return (
                                <Form.Item name="tarfile" label="镜像文件">
                                    <Upload.Dragger>
                                        <p className="ant-upload-drag-icon">
                                            <CloudUploadOutlined />
                                        </p>
                                        <p className="ant-upload-text">点击或拖拽上传 .tar 文件</p>
                                    </Upload.Dragger>
                                </Form.Item>
                            );
                        }
                        if (source === 'registry') {
                            return (
                                <Form.Item
                                    name="registryUrl"
                                    label="源镜像地址"
                                    rules={[{ required: true, message: '请输入源镜像地址' }]}
                                >
                                    <Input placeholder="例如: docker.io/library/python:3.11" />
                                </Form.Item>
                            );
                        }
                        return null;
                    }}
                </Form.Item>

                <Form.Item name="categories" label="分类标签">
                    <Select mode="tags" placeholder="添加分类标签">
                        <Select.Option value="AI/ML">AI/ML</Select.Option>
                        <Select.Option value="Deep Learning">Deep Learning</Select.Option>
                        <Select.Option value="NLP">NLP</Select.Option>
                        <Select.Option value="GPU">GPU</Select.Option>
                    </Select>
                </Form.Item>
            </Form>
        </Modal>
    );
};

// 镜像列表页面 - 全宽布局
const ImageRegistryList: React.FC = () => {
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedArchitectures, setSelectedArchitectures] = useState<string[]>([]);
    const [showOfficialOnly, setShowOfficialOnly] = useState(false);

    // 筛选镜像
    const filteredImages = images.filter(img => {
        const matchSearch = img.name.toLowerCase().includes(searchText.toLowerCase()) ||
            img.description.toLowerCase().includes(searchText.toLowerCase());
        const matchCategories = selectedCategories.length === 0 ||
            img.categories.some(c => selectedCategories.includes(c));
        const matchArchitectures = selectedArchitectures.length === 0 ||
            img.architectures.some(a => selectedArchitectures.includes(a));
        const matchOfficial = !showOfficialOnly || img.official;
        return matchSearch && matchCategories && matchArchitectures && matchOfficial;
    });

    const clearFilters = () => {
        setSelectedCategories([]);
        setSelectedArchitectures([]);
        setShowOfficialOnly(false);
    };

    const hasFilters = selectedCategories.length > 0 || selectedArchitectures.length > 0 || showOfficialOnly;

    return (
        <div className="h-full overflow-y-auto">
            <div className="p-6">
                {/* 顶部标题栏 */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple m-0">
                            镜像仓库 (Image Registry)
                        </h1>
                        <p className="text-gray-500 mt-1 mb-0">管理容器镜像资产</p>
                    </div>
                    <ButtonPro
                        type="primary"
                        icon={<CloudUploadOutlined />}
                        onClick={() => setUploadModalOpen(true)}
                        size="large"
                    >
                        上传镜像
                    </ButtonPro>
                </div>

                <div className="flex gap-6">
                    {/* 左侧筛选器 - 固定宽度 */}
                    <div className="w-56 flex-shrink-0">
                        <div className="sticky top-4">
                            <div className="flex items-center justify-between mb-4">
                                <span className="font-semibold text-gray-700">Filter by</span>
                                {hasFilters && (
                                    <a
                                        className="text-xs text-blue-500 cursor-pointer hover:underline"
                                        onClick={clearFilters}
                                    >
                                        Clear All
                                    </a>
                                )}
                            </div>

                            <Collapse
                                defaultActiveKey={['trusted', 'categories', 'architectures']}
                                ghost
                                expandIconPosition="end"
                                className="filter-collapse bg-transparent"
                                items={[
                                    {
                                        key: 'trusted',
                                        label: <span className="font-medium text-gray-700 text-sm">Trusted content</span>,
                                        children: (
                                            <div className="space-y-2 pl-1">
                                                <Checkbox
                                                    checked={showOfficialOnly}
                                                    onChange={e => setShowOfficialOnly(e.target.checked)}
                                                >
                                                    <span className="text-sm flex items-center gap-1">
                                                        <CheckCircleOutlined className="text-blue-500" />
                                                        Official Image
                                                    </span>
                                                </Checkbox>
                                            </div>
                                        )
                                    },
                                    {
                                        key: 'categories',
                                        label: <span className="font-medium text-gray-700 text-sm">Categories</span>,
                                        children: (
                                            <Checkbox.Group
                                                value={selectedCategories}
                                                onChange={v => setSelectedCategories(v as string[])}
                                                className="flex flex-col gap-1 pl-1"
                                            >
                                                {filterConfig.categories.map(cat => (
                                                    <Checkbox key={cat.value} value={cat.value}>
                                                        <span className="text-sm">{cat.label}</span>
                                                    </Checkbox>
                                                ))}
                                            </Checkbox.Group>
                                        )
                                    },
                                    {
                                        key: 'architectures',
                                        label: <span className="font-medium text-gray-700 text-sm">Architectures</span>,
                                        children: (
                                            <Checkbox.Group
                                                value={selectedArchitectures}
                                                onChange={v => setSelectedArchitectures(v as string[])}
                                                className="flex flex-col gap-1 pl-1"
                                            >
                                                {filterConfig.architectures.map(arch => (
                                                    <Checkbox key={arch.value} value={arch.value}>
                                                        <span className="text-sm">{arch.label}</span>
                                                    </Checkbox>
                                                ))}
                                            </Checkbox.Group>
                                        )
                                    }
                                ]}
                            />
                        </div>
                    </div>

                    {/* 右侧内容区 - 自适应宽度 */}
                    <div className="flex-1 min-w-0">
                        {/* 搜索栏和结果统计 */}
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <Input
                                    placeholder="搜索镜像..."
                                    prefix={<SearchOutlined className="text-gray-400" />}
                                    className="w-72"
                                    value={searchText}
                                    onChange={e => setSearchText(e.target.value)}
                                    allowClear
                                />
                                <Text type="secondary" className="whitespace-nowrap">
                                    1 - {filteredImages.length} of {images.length} available results
                                </Text>
                            </div>
                            <Select defaultValue="suggested" className="w-32">
                                <Select.Option value="suggested">Suggested</Select.Option>
                                <Select.Option value="pulls">Most Pulls</Select.Option>
                                <Select.Option value="stars">Most Stars</Select.Option>
                                <Select.Option value="updated">Recently Updated</Select.Option>
                            </Select>
                        </div>

                        {/* 已选筛选标签 */}
                        {hasFilters && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {showOfficialOnly && (
                                    <Tag
                                        closable
                                        onClose={() => setShowOfficialOnly(false)}
                                        className="bg-blue-50 border-blue-200"
                                    >
                                        Official Image
                                    </Tag>
                                )}
                                {selectedArchitectures.map(arch => (
                                    <Tag
                                        key={arch}
                                        closable
                                        onClose={() => setSelectedArchitectures(prev => prev.filter(a => a !== arch))}
                                        className="bg-green-50 border-green-200"
                                    >
                                        {arch}
                                    </Tag>
                                ))}
                            </div>
                        )}

                        {/* 镜像网格 - 3列布局 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredImages.map(image => (
                                <ImageCard
                                    key={image.key}
                                    image={image}
                                    onClick={() => navigate(`/images/${image.key}`)}
                                />
                            ))}
                        </div>

                        {filteredImages.length === 0 && (
                            <div className="text-center py-20 text-gray-400">
                                <ContainerOutlined className="text-6xl mb-4" />
                                <p className="text-lg">没有找到匹配的镜像</p>
                            </div>
                        )}
                    </div>
                </div>

                <UploadImageModal
                    open={uploadModalOpen}
                    onClose={() => setUploadModalOpen(false)}
                />
            </div>
        </div>
    );
};

// 镜像详情页面
const ImageRegistryDetail: React.FC = () => {
    const { id } = useParams();
    const image = images.find(m => m.key === id) || images[0];
    const tags = imageTags[image.key] || imageTags['1'];

    const copyCommand = (cmd: string) => {
        navigator.clipboard.writeText(cmd);
        message.success('已复制到剪贴板');
    };

    const pullCommand = `docker pull registry.ai-nexus.com/${image.name}:latest`;

    return (
        <div className="h-full overflow-y-auto">
            <div className="p-6">
                <Breadcrumb
                    items={[
                        { title: <Link to="/images">镜像仓库</Link> },
                        { title: image.name }
                    ]}
                    className="mb-6"
                />

                <Row gutter={24}>
                    <Col span={16}>
                        {/* 镜像信息卡片 */}
                        <CardPro className="mb-6 shadow-sm">
                            <div className="flex items-start mb-6">
                                <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl shadow-lg mr-6">
                                    {image.icon}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h2 className="text-2xl font-bold text-gray-800 m-0">{image.name}</h2>
                                        {image.official && (
                                            <Tag color="blue" bordered={false} className="px-2 py-0.5">
                                                <CheckCircleOutlined className="mr-1" />Official
                                            </Tag>
                                        )}
                                    </div>
                                    <div className="text-gray-500 flex items-center gap-2 mb-3">
                                        <span>由 <span className="text-gray-800 font-medium">{image.publisher}</span> 发布</span>
                                        <span>•</span>
                                        <span>更新于 {image.updated}</span>
                                    </div>
                                    <div className="flex gap-2 flex-wrap">
                                        {image.categories.map(cat => (
                                            <Tag key={cat} bordered={false} className="bg-blue-50 text-blue-600 px-3 py-1">
                                                {cat}
                                            </Tag>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <Paragraph className="text-gray-600 leading-relaxed text-lg">
                                {image.description}
                            </Paragraph>

                            {/* 支持的架构 */}
                            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                <div className="text-sm text-gray-500 mb-2">支持的架构</div>
                                <div className="flex flex-wrap gap-2">
                                    {image.architectures.map(arch => (
                                        <Tag key={arch} color={archColors[arch] || 'default'} className="px-3 py-1">
                                            {arch}
                                        </Tag>
                                    ))}
                                </div>
                            </div>

                            {/* 拉取命令 */}
                            <div className="mt-4 p-4 bg-gray-900 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <code className="text-green-400 text-sm font-mono">
                                        {pullCommand}
                                    </code>
                                    <Tooltip title="复制命令">
                                        <ButtonPro
                                            type="text"
                                            icon={<CopyOutlined className="text-gray-400 hover:text-white" />}
                                            onClick={() => copyCommand(pullCommand)}
                                        />
                                    </Tooltip>
                                </div>
                            </div>
                        </CardPro>

                        {/* 标签列表 */}
                        <CardPro title={<span><TagOutlined className="mr-2" />镜像标签</span>} className="shadow-sm">
                            <Tabs
                                items={[
                                    {
                                        key: 'tags',
                                        label: '标签列表',
                                        children: (
                                            <List
                                                itemLayout="horizontal"
                                                dataSource={tags}
                                                renderItem={item => (
                                                    <List.Item
                                                        actions={[
                                                            <Tooltip title="复制拉取命令" key="copy">
                                                                <ButtonPro
                                                                    type="link"
                                                                    icon={<CopyOutlined />}
                                                                    onClick={() => copyCommand(`docker pull registry.ai-nexus.com/${image.name}:${item.tag}`)}
                                                                >
                                                                    复制
                                                                </ButtonPro>
                                                            </Tooltip>
                                                        ]}
                                                    >
                                                        <List.Item.Meta
                                                            avatar={
                                                                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                                                                    <TagOutlined className="text-gray-400" />
                                                                </div>
                                                            }
                                                            title={
                                                                <Space>
                                                                    <code className="font-semibold text-gray-700">{item.tag}</code>
                                                                    {item.tag === 'latest' && (
                                                                        <Tag color="green" bordered={false}>Latest</Tag>
                                                                    )}
                                                                </Space>
                                                            }
                                                            description={
                                                                <div className="flex flex-col gap-1">
                                                                    <Space className="text-gray-400 text-xs">
                                                                        <span>{item.size}</span>
                                                                        <span>•</span>
                                                                        <span>{item.updated}</span>
                                                                        <span>•</span>
                                                                        <Tooltip title={item.digest}>
                                                                            <span className="cursor-help">{item.digest.slice(0, 20)}...</span>
                                                                        </Tooltip>
                                                                    </Space>
                                                                    <div className="flex gap-1 mt-1">
                                                                        {item.architectures.map(arch => (
                                                                            <Tag key={arch} color={archColors[arch]} bordered={false} className="text-xs px-1.5 py-0 m-0">
                                                                                {arch}
                                                                            </Tag>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            }
                                                        />
                                                    </List.Item>
                                                )}
                                            />
                                        )
                                    },
                                    {
                                        key: 'overview',
                                        label: '使用说明',
                                        children: (
                                            <div className="prose max-w-none">
                                                <h4>快速开始</h4>
                                                <p>使用以下命令拉取镜像：</p>
                                                <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
                                                    <code>{pullCommand}</code>
                                                </pre>
                                                <h4>运行容器</h4>
                                                <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
                                                    <code>{`docker run -it --gpus all registry.ai-nexus.com/${image.name}:latest`}</code>
                                                </pre>
                                            </div>
                                        )
                                    }
                                ]}
                            />
                        </CardPro>
                    </Col>

                    {/* 右侧元数据 */}
                    <Col span={8}>
                        <CardPro title="元数据" className="shadow-sm sticky top-4">
                            <Descriptions column={1} size="middle" contentStyle={{ fontWeight: 500 }} labelStyle={{ color: '#888' }}>
                                <Descriptions.Item label="拉取次数">
                                    <Space>
                                        <DownloadOutlined className="text-tech-blue" />
                                        {image.pulls}
                                    </Space>
                                </Descriptions.Item>
                                <Descriptions.Item label="Star 数">
                                    <Space>
                                        <StarOutlined className="text-yellow-500" />
                                        {image.stars.toLocaleString()}
                                    </Space>
                                </Descriptions.Item>
                                <Descriptions.Item label="最后更新">{image.updated}</Descriptions.Item>
                                <Descriptions.Item label="发布者">{image.publisher}</Descriptions.Item>
                                <Descriptions.Item label="标签数">{tags.length} 个</Descriptions.Item>
                                <Descriptions.Item label="架构">
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {image.architectures.map(arch => (
                                            <Tag key={arch} color={archColors[arch]} className="m-0">{arch}</Tag>
                                        ))}
                                    </div>
                                </Descriptions.Item>
                                <Descriptions.Item label="类别">
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {image.categories.map(cat => (
                                            <Tag key={cat} className="m-0">{cat}</Tag>
                                        ))}
                                    </div>
                                </Descriptions.Item>
                            </Descriptions>

                            <div className="mt-6 pt-4 border-t border-gray-100">
                                <div className="text-sm text-gray-500 mb-2">仓库地址</div>
                                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                                    <code className="text-xs flex-1 truncate">registry.ai-nexus.com/{image.name}</code>
                                    <ButtonPro
                                        type="text"
                                        size="small"
                                        icon={<CopyOutlined />}
                                        onClick={() => copyCommand(`registry.ai-nexus.com/${image.name}`)}
                                    />
                                </div>
                            </div>
                        </CardPro>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

// 主页面组件
const ImageRegistryPage: React.FC = () => {
    return (
        <Routes>
            <Route index element={<ImageRegistryList />} />
            <Route path=":id" element={<ImageRegistryDetail />} />
        </Routes>
    );
};

export default ImageRegistryPage;
