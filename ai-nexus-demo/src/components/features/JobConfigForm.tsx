
import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { Form, Select, Radio, InputNumber, Row, Col, Typography, Tag, Input, Space, Modal, Table, Button } from 'antd';
import type { FormInstance } from 'antd';
import { CloudServerOutlined, ThunderboltOutlined, BlockOutlined, AppstoreAddOutlined, MinusCircleOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import ButtonPro from '../base/ButtonPro';
import CardPro from '../base/CardPro';
import CommonConfigModal from './CommonConfigModal';
import SaveConfigModal from './SaveConfigModal';
import ResourcePoolSelector from './ResourcePoolSelector';
import NodeEligibilityList from './NodeEligibilityList';
import ImageSelector from './ImageSelector';
import { mockResourcePools, mockNodes } from '../../data/mockResources';
import { getSupportedArchitectures } from '../../data/mockImages';

const { Option } = Select;
const { Text } = Typography;

const MonacoEditor = React.lazy(() => import('react-monaco-editor'));

interface ParameterItem {
    key: string;
    value: string;
    desc?: string;
    // Rich Metadata for UI
    type?: 'string' | 'number' | 'select' | 'boolean';
    options?: string[];
    min?: number;
    max?: number;
    step?: number;
    constraintText?: string; // e.g. "[8,1024], step:8"
    isCustom?: boolean; // New field to track if param is user-added
    displayName?: string; // e.g. "Batch Size"
}

export interface JobConfigValues {
    arch: string;
    network: string;
    cpu: number;
    memory: number;
    gpu: number;
    npu: number;
    image: string;
    model?: string;
    dataset?: string[];
    resourcePool: string;
    command: string;
    params: ParameterItem[];
    env: { key: string; value: string }[];
    acceleratorModel?: string;
    replicas?: number;
}

interface JobConfigFormProps {
    form: FormInstance<JobConfigValues>;
    showSaveButton?: boolean;
    readOnly?: boolean;
    hideResources?: boolean;
    children?: React.ReactNode;
}

// Local mock data removed in favor of shared mockResources.ts

const ModelSelector: React.FC<{ value?: string; onChange?: (value: string | undefined) => void }> = ({ value, onChange }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [tempValue, setTempValue] = useState<string | undefined>(value);

    // Mock Models
    const models = [
        { label: 'Llama-2-7b-chat (Large Language Model)', value: 'llama2-7b', type: 'LLM' },
        { label: 'ResNet-50 (CV / Image Classification)', value: 'resnet50', type: 'CV' },
        { label: 'BERT-Base-Chinese (NLP)', value: 'bert-base', type: 'NLP' },
        { label: 'Stable Diffusion v1.5 (AIGC)', value: 'sd-v1.5', type: 'AIGC' },
    ];

    const handleOpen = () => {
        setTempValue(value);
        setIsModalOpen(true);
    };

    const handleOk = () => {
        onChange?.(tempValue);
        setIsModalOpen(false);
    };

    const selectedModel = models.find(m => m.value === value);

    return (
        <div>
            {value ? (
                <div className="inline-flex items-center bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-md">
                    <span className="mr-2 font-medium">{selectedModel?.label || value}</span>
                    <MinusCircleOutlined
                        className="cursor-pointer hover:text-blue-900"
                        onClick={() => onChange?.(undefined)}
                    />
                </div>
            ) : (
                <ButtonPro type="dashed" icon={<PlusOutlined />} onClick={handleOpen}>
                    选择模型
                </ButtonPro>
            )}

            <Modal title="选择预加载模型" open={isModalOpen} onOk={handleOk} onCancel={() => setIsModalOpen(false)}>
                <Radio.Group className="w-full" value={tempValue} onChange={(e) => setTempValue(e.target.value)}>
                    <Space direction="vertical" className="w-full">
                        {models.map(model => (
                            <Radio key={model.value} value={model.value} className="w-full p-3 border border-gray-100 rounded hover:bg-gray-50">
                                <div>
                                    <div className="font-medium">{model.label}</div>
                                    <div className="text-xs text-gray-400">{model.type}</div>
                                </div>
                            </Radio>
                        ))}
                    </Space>
                </Radio.Group>
            </Modal>
        </div>
    );
};

const DatasetSelector: React.FC<{ value?: string[] | string; onChange?: (value: string[]) => void }> = ({ value = [], onChange }) => {
    // Ensure value is always an array (handle legacy string data)
    const safeValue = useMemo(() => {
        if (Array.isArray(value)) return value;
        if (typeof value === 'string' && value) return [value];
        return [];
    }, [value]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [tempValue, setTempValue] = useState<string[]>(safeValue);

    // Sync tempValue when value changes - Removed to prevent infinite loop
    // tempValue is initialized on modal open


    // Mock Datasets
    const datasets = [
        { label: 'COCO 2017 (Object Detection)', value: 'coco2017', size: '25GB' },
        { label: 'ImageNet-1k (Classification)', value: 'imagenet', size: '150GB' },
        { label: 'WikiText (NLP Corpus)', value: 'wiki-text', size: '500MB' },
        { label: 'Cityscapes (Segmentation)', value: 'cityscapes', size: '12GB' },
        { label: 'Custom SFT Data', value: 'custom-sft-data', size: 'Unknown' }, // Added to match mock data
    ];

    const handleOpen = () => {
        setTempValue(safeValue);
        setIsModalOpen(true);
    };

    const handleOk = () => {
        onChange?.(tempValue);
        setIsModalOpen(false);
    };

    const toggleSelect = (val: string) => {
        if (tempValue.includes(val)) {
            setTempValue(tempValue.filter(v => v !== val));
        } else {
            setTempValue([...tempValue, val]);
        }
    };

    return (
        <div>
            <div className="flex flex-wrap gap-2 mb-2">
                {safeValue.map(val => {
                    const info = datasets.find(d => d.value === val);
                    return (
                        <div key={val} className="inline-flex items-center bg-gray-100 border border-gray-200 text-gray-700 px-3 py-1.5 rounded-md">
                            <span className="mr-2 text-sm">{info?.label || val}</span>
                            <MinusCircleOutlined
                                className="cursor-pointer text-gray-400 hover:text-red-500"
                                onClick={() => onChange?.(safeValue.filter(v => v !== val))}
                            />
                        </div>
                    );
                })}
                <ButtonPro type="dashed" icon={<PlusOutlined />} onClick={handleOpen}>
                    添加数据集
                </ButtonPro>
            </div>

            <Modal title="选择数据集" open={isModalOpen} onOk={handleOk} onCancel={() => setIsModalOpen(false)}>
                <Space direction="vertical" className="w-full">
                    {datasets.map(d => {
                        const checked = tempValue.includes(d.value);
                        return (
                            <div
                                key={d.value}
                                className={`flex items - center justify - between p - 3 border rounded cursor - pointer transition - colors ${checked ? 'border-tech-blue bg-blue-50/30' : 'border-gray-100 hover:bg-gray-50'} `}
                                onClick={() => toggleSelect(d.value)}
                            >
                                <div>
                                    <div className="font-medium">{d.label}</div>
                                    <div className="text-xs text-gray-400">{d.size}</div>
                                </div>
                                {checked && <div className="text-tech-blue font-bold">✓</div>}
                            </div>
                        );
                    })}
                </Space>
            </Modal>
        </div>
    );
};

const ParameterTemplateModal: React.FC<{ onSelect: (params: ParameterItem[]) => void }> = ({ onSelect }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTemplateIndex, setActiveTemplateIndex] = useState<number>(0);
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

    const templates = [
        {
            name: 'Qwen-7B-Chat 微调参数',
            desc: '适用于 Qwen-7B 模型的 LoRA 微调配置 (Updated)',
            params: [
                {
                    key: 'batch_size',
                    displayName: '批次大小',
                    value: '512',
                    desc: '批次大小，代表模型训练过程中，模型更新模型参数的数据步长',
                    type: 'number',
                    min: 128,
                    max: 2048,
                    step: 128,
                    constraintText: '[128, 2048], step: 128'
                },
                {
                    key: 'eval_steps',
                    displayName: '验证步数',
                    value: '50',
                    desc: '验证步数，训练阶段针模型的验证间隔步长',
                    type: 'number',
                    min: 1,
                    max: 2147483647,
                    constraintText: '> 1'
                },
                {
                    key: 'learning_rate',
                    displayName: '学习率',
                    value: '7e-6',
                    desc: '学习率，代表每次更新数据的增量参数权重',
                    type: 'string',
                    constraintText: 'Float'
                },
                {
                    key: 'lr_scheduler_type',
                    displayName: '学习率调整策略',
                    value: 'linear',
                    desc: '学习率调整策略，动态地改变模型在训练过程中更新权重时所采用的学习率大小',
                    type: 'select',
                    options: ['constant', 'linear', 'cosine', 'inverse-square-root', 'WSD'],
                    constraintText: 'Select Strategy'
                },
                {
                    key: 'max_length',
                    displayName: '序列长度',
                    value: '32768',
                    desc: '序列长度，单个训练数据样本的最大长度',
                    type: 'number',
                    min: 500,
                    max: 131072,
                    constraintText: '[500, 131072]'
                },
                {
                    key: 'n_epochs',
                    displayName: '循环次数',
                    value: '3',
                    desc: '循环次数，代表模型训练过程中模型学习数据集的次数',
                    type: 'number',
                    min: 1,
                    max: 200,
                    step: 1,
                    constraintText: '[1, 200]'
                },
                {
                    key: 'save_strategy',
                    displayName: '保存策略',
                    value: 'epoch',
                    desc: '保存checkpoint的策略',
                    type: 'select',
                    options: ['steps', 'epoch'],
                    constraintText: 'Select Strategy'
                },
                {
                    key: 'save_total_limit',
                    displayName: '导出数量上限',
                    value: '1',
                    desc: 'Checkpoint产出数量上限',
                    type: 'number',
                    min: 1,
                    max: 10,
                    step: 1,
                    constraintText: '[1, 10]'
                },
                {
                    key: 'useQwenMixedStrategy',
                    displayName: '使用混合策略',
                    value: 'false',
                    desc: '是否使用 Qwen 混合策略',
                    type: 'boolean',
                    options: ['true', 'false'],
                    constraintText: 'Boolean'
                }
            ] as ParameterItem[]
        },
        {
            name: 'Llama-2-13B 全量微调',
            desc: '适用于 Llama-2-13B 的全参数微调',
            params: [
                { key: 'batch_size', value: '64', desc: '批次大小', type: 'number', min: 8, constraintText: '> 8' },
                { key: 'learning_rate', value: '2e-5', desc: '学习率' },
                { key: 'num_train_epochs', value: '5', desc: '训练轮数', type: 'number' },
                { key: 'gradient_accumulation_steps', value: '4', desc: '梯度累积步数', type: 'number' },
                { key: 'save_steps', value: '500', desc: '保存步数', type: 'number' },
                { key: 'fp16', value: 'True', desc: '混合精度训练', type: 'boolean', options: ['True', 'False'], constraintText: 'Boolean' },
                { key: 'optim', value: 'adamw_torch', desc: '优化器', type: 'select', options: ['adamw_torch', 'adamw_hf', 'sgd'], constraintText: 'Optimizer Type' },
            ] as ParameterItem[]
        },
        {
            name: 'BERT-Base 预训练',
            desc: 'BERT 模型的 Masked LM 预训练配置',
            params: [
                { key: 'batch_size', value: '32', desc: '批次大小', type: 'number' },
                { key: 'learning_rate', value: '5e-5', desc: '学习率' },
                { key: 'warmup_steps', value: '1000', desc: '预热步数', type: 'number' },
                { key: 'weight_decay', value: '0.01', desc: '权重衰减', type: 'number' },
                { key: 'logging_dir', value: './logs', desc: '日志目录' },
            ] as ParameterItem[]
        }
    ];

    const activeTemplate = templates[activeTemplateIndex];

    // Auto-select all params when template switches
    useEffect(() => {
        if (activeTemplate) {
            setSelectedRowKeys(activeTemplate.params.map(p => p.key));
        }
    }, [activeTemplateIndex]);

    const handleImport = () => {
        const selectedParams = activeTemplate.params.filter(p => selectedRowKeys.includes(p.key));
        onSelect(selectedParams);
        setIsModalOpen(false);
    };

    const columns = [
        {
            title: '参数名 (Name)',
            dataIndex: 'key',
            key: 'key',
            width: '35%',
            render: (text: string, record: ParameterItem) => (
                <div>
                    {record.displayName && <div className="font-medium text-gray-700">{record.displayName}</div>}
                    <Text code className="text-xs">{text}</Text>
                </div>
            )
        },
        { title: '默认值', dataIndex: 'value', key: 'value', width: '20%' },
        {
            title: '说明',
            dataIndex: 'desc',
            key: 'desc',
            render: (text: string, record: ParameterItem) => (
                <div>
                    <div className="mb-1">{text}</div>
                    {record.constraintText && <Tag className="m-0 text-[10px] bg-gray-50">{record.constraintText}</Tag>}
                </div>
            )
        },
    ];

    return (
        <>
            <ButtonPro type="link" size="small" icon={<AppstoreAddOutlined />} className="text-tech-blue" onClick={() => setIsModalOpen(true)}>
                选择常规参数
            </ButtonPro>
            <Modal
                title="选择参数模板"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                width={1400}
                onOk={handleImport}
                okText={`导入选中参数(${selectedRowKeys.length})`}
                cancelText="取消"
            >
                <div className="flex h-[650px] border border-gray-200 rounded-lg overflow-hidden">
                    {/* Left Sidebar: Templates */}
                    <div className="w-72 border-r border-gray-200 bg-gray-50 overflow-y-auto flex-shrink-0">
                        {templates.map((t, idx) => (
                            <div
                                key={idx}
                                className={`p-5 border-b border-gray-100 cursor-pointer transition-colors ${idx === activeTemplateIndex ? 'bg-white border-l-4 border-l-tech-blue shadow-sm' : 'hover:bg-gray-100'}`}
                                onClick={() => setActiveTemplateIndex(idx)}
                            >
                                <div className={`font-medium text-base mb-2 ${idx === activeTemplateIndex ? 'text-tech-blue' : 'text-gray-700'}`}>{t.name}</div>
                                <div className="text-sm text-gray-400 line-clamp-2 leading-relaxed">{t.desc}</div>
                                <div className="mt-3">
                                    <Tag className="m-0 text-xs">{t.params.length} 参数</Tag>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Right Content: Parameters Table */}
                    <div className="flex-1 flex flex-col bg-white min-w-0 overflow-hidden">
                        <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center flex-shrink-0">
                            <div>
                                <div className="font-semibold text-lg text-gray-800">{activeTemplate.name}</div>
                                <div className="text-sm text-gray-500 mt-1">{activeTemplate.desc}</div>
                            </div>
                            <Button type="text" size="small" className="text-tech-blue" onClick={() => setSelectedRowKeys(activeTemplate.params.map(p => p.key))}>全选</Button>
                        </div>
                        <div className="flex-1 overflow-auto">
                            <Table
                                rowSelection={{
                                    selectedRowKeys,
                                    onChange: (keys) => setSelectedRowKeys(keys),
                                }}
                                columns={columns}
                                dataSource={activeTemplate.params}
                                size="middle"
                                pagination={false}
                                rowKey="key"
                                className="border-none"
                            />
                        </div>
                    </div>
                </div>
            </Modal>
        </>
    );
};

const JobConfigForm: React.FC<JobConfigFormProps> = ({ form, showSaveButton = false, readOnly = false, hideResources = false, children }) => {
    // Watch resourcePool directly
    const selectedPoolId = Form.useWatch('resourcePool', form);
    const [isCommonConfigModalOpen, setIsCommonConfigModalOpen] = useState(false);
    const [isSaveConfigModalOpen, setIsSaveConfigModalOpen] = useState(false);
    const [isResourcePoolModalOpen, setIsResourcePoolModalOpen] = useState(false);
    const [isNodeListModalOpen, setIsNodeListModalOpen] = useState(false);

    // Find pool from mockResources and map to flat structure for form logic
    const foundPool = mockResourcePools.find(p => p.id === selectedPoolId) || mockResourcePools[0];

    // Helper to get remaining resource
    const getRem = (type: string) => {
        const q = foundPool.quotas.find(q => q.type === type || (type === 'gpu' && (q.type.includes('.com/') || q.type.includes('GPU'))));
        return q ? q.total - q.used : 0;
    };
    const getTotal = (type: string) => {
        const q = foundPool.quotas.find(q => q.type === type || (type === 'gpu' && (q.type.includes('.com/') || q.type.includes('GPU'))));
        return q ? q.total : 0;
    };

    const gpuQuota = foundPool.quotas.find(q => q.type.includes('.com/') || q.type.includes('GPU'));

    // Get all accelerator options
    const acceleratorOptions = foundPool.quotas
        .filter(q => q.type.includes('.com/') || q.type.includes('GPU') || q.type.includes('Ascend'))
        .map(q => ({ label: q.model || q.type, value: q.model || q.type, ...q }));

    const poolInfo = {
        label: foundPool.name,
        desc: foundPool.description || '',
        cpuTotal: getTotal('cpu'),
        cpuFree: getRem('cpu'),
        memTotal: getTotal('memory'),
        memFree: getRem('memory'),
        gpuType: gpuQuota ? gpuQuota.type : 'None',
        gpuTotal: getTotal('gpu'),
        gpuFree: getRem('gpu'),
        accelerators: acceleratorOptions
    };



    // Watch accelerator model
    const acceleratorModel = Form.useWatch('acceleratorModel', form);

    // Watch params to auto-update command
    const params = Form.useWatch('params', form) as ParameterItem[] | undefined;

    // Reset resources when pool changes
    useEffect(() => {
        const firstAccel = acceleratorOptions[0];
        form.setFieldsValue({
            acceleratorModel: firstAccel ? (firstAccel.model || firstAccel.type) : undefined,
            gpu: firstAccel ? 1 : 0,
        });
    }, [selectedPoolId, form, poolInfo.label]);

    // Auto-update command when params array changes
    useEffect(() => {
        if (Array.isArray(params)) {
            const paramFlags = params
                .filter((p: ParameterItem) => p && p.key) // valid items only
                .map((p: ParameterItem) => `--${p.key} ${p.value || ''} `)
                .join(' ');

            const cmd = `python train.py ${paramFlags} `;
            form.setFieldsValue({ command: cmd });
        }
    }, [params, form]);

    const handleResetParams = () => {
        form.setFieldValue('params', []);
    };

    const handleLoadCommonConfig = (config: Partial<JobConfigValues>) => {
        form.setFieldsValue(config);
    };

    return (
        <>
            <Form form={form} layout="vertical"
                disabled={readOnly}
                initialValues={{
                    arch: 'amd64',
                    resourcePool: 'pool-default', // Updated default ID
                    network: 'eth0',
                    cpu: 4,
                    memory: 8,
                    image: 'pytorch:2.0.1',
                    params: [], // Default empty
                    env: []
                }}
                size="large" className="p-0">
                <div className="space-y-6">
                    {/* Save Config Button - Load button now in page header */}
                    {showSaveButton && !readOnly && (
                        <div className="flex justify-end">
                            <ButtonPro
                                type="primary"
                                icon={<SaveOutlined />}
                                onClick={() => setIsSaveConfigModalOpen(true)}
                            >
                                保存为常用配置
                            </ButtonPro>
                        </div>
                    )}


                    {/* Injected Content (e.g. Training Task Selector) */}
                    {children}

                    {/* Section 1: Basic Configuration (Merged with Algorithm) */}
                    <CardPro
                        title={<><BlockOutlined className="mr-2 text-tech-blue" />基础配置</>}
                        className="shadow-sm"
                    >

                        <Row gutter={24} className="mb-2">
                            <Col span={24}>
                                <Form.Item label="基础镜像" name="image" rules={[{ required: true, message: '请选择基础镜像' }]}>
                                    <ImageSelector />
                                </Form.Item>
                            </Col>
                        </Row>

                        <div className="pt-2 border-t border-gray-100">
                            <Row gutter={24} className="mt-4">
                                <Col span={12}>
                                    {/* Model Selection */}
                                    <Form.Item label="加载模型" name="model" className="mb-2">
                                        <ModelSelector />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    {/* Dataset Selection */}
                                    <Form.Item label="加载数据集" name="dataset" className="mb-2">
                                        <DatasetSelector />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>
                    </CardPro>

                    {/* Section 2: Startup Config */}
                    <CardPro
                        title={<><AppstoreAddOutlined className="mr-2 text-tech-blue" />启动配置</>}
                        className="shadow-sm"
                    >
                        {/* Hyperparameters Configuration */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-3">
                                <div className="text-sm font-medium text-gray-700">参数配置</div>
                                <div className="flex items-center gap-4">
                                    <Button type="link" size="small" icon={<ThunderboltOutlined />} onClick={handleResetParams} className="text-gray-400 hover:text-tech-blue hidden">恢复默认配置</Button>
                                    {/* Template Modal */}
                                    <ParameterTemplateModal onSelect={(newParams) => {
                                        form.setFieldValue('params', newParams);
                                    }} />
                                </div>
                            </div>
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                {/* Header */}
                                <div className="flex bg-gray-50 border-b border-gray-200 px-6 py-3 text-xs font-medium text-gray-500">
                                    <div className="w-1/4">参数名称</div>
                                    <div className="w-1/2">配置</div>
                                    <div className="w-1/4">说明</div>
                                </div>

                                {/* List Content */}
                                <div className="bg-white">
                                    <Form.List name="params">
                                        {(fields, { add, remove }) => (
                                            <>
                                                {fields.length === 0 && (
                                                    <div className="p-8 text-center text-gray-400 text-xs italic">
                                                        暂无参数配置，请点击右上角选择模板或手动添加
                                                    </div>
                                                )}
                                                {fields.map(({ key, name, ...restField }) => {
                                                    // Use getFieldValue for stable read during re-renders
                                                    const isCustom = form.getFieldValue(['params', name, 'isCustom']);
                                                    const desc = form.getFieldValue(['params', name, 'desc']);
                                                    const fieldType = form.getFieldValue(['params', name, 'type']);
                                                    const min = form.getFieldValue(['params', name, 'min']);
                                                    const max = form.getFieldValue(['params', name, 'max']);
                                                    const step = form.getFieldValue(['params', name, 'step']);
                                                    const options = form.getFieldValue(['params', name, 'options']);
                                                    const constraintText = form.getFieldValue(['params', name, 'constraintText']);
                                                    const displayName = form.getFieldValue(['params', name, 'displayName']);

                                                    return (
                                                        <div key={key} className="flex px-6 py-4 items-center hover:bg-gray-50/50 transition-colors group border-b border-gray-100 last:border-0">
                                                            {/* Hidden fields to persist metadata */}
                                                            <Form.Item name={[name, 'isCustom']} hidden><Input /></Form.Item>
                                                            <Form.Item name={[name, 'type']} hidden><Input /></Form.Item>
                                                            <Form.Item name={[name, 'min']} hidden><InputNumber /></Form.Item>
                                                            <Form.Item name={[name, 'max']} hidden><InputNumber /></Form.Item>
                                                            <Form.Item name={[name, 'step']} hidden><InputNumber /></Form.Item>
                                                            <Form.Item name={[name, 'options']} hidden><Input /></Form.Item>
                                                            <Form.Item name={[name, 'constraintText']} hidden><Input /></Form.Item>
                                                            <Form.Item name={[name, 'displayName']} hidden><Input /></Form.Item>
                                                            {/* Key Input */}
                                                            <div className="w-1/4 pr-4">
                                                                <Form.Item
                                                                    {...restField}
                                                                    name={[name, 'key']}
                                                                    className="mb-0"
                                                                    rules={[{ required: true, message: '请输入参数名' }]}
                                                                >
                                                                    {displayName ? (
                                                                        <div className="flex flex-col">
                                                                            <span className="text-sm font-medium text-gray-700">{form.getFieldValue(['params', name, 'key'])}</span>
                                                                        </div>
                                                                    ) : (
                                                                        <Input placeholder="Param Name" className="font-mono text-sm border-transparent hover:border-gray-300 focus:border-tech-blue bg-transparent px-0 text-gray-700 font-medium" />
                                                                    )}
                                                                </Form.Item>
                                                            </div>

                                                            {/* Value Input (Rich) */}
                                                            <div className="w-1/2 pr-4 flex items-center gap-4">
                                                                <Form.Item
                                                                    {...restField}
                                                                    name={[name, 'value']}
                                                                    className="mb-0 flex-none w-[200px]"
                                                                    rules={[{ required: true, message: '请输入参数值' }]}
                                                                >
                                                                    {fieldType === 'select' && options ? (
                                                                        <Select options={options.map((o: string) => ({ label: o, value: o }))} className="w-full" />
                                                                    ) : fieldType === 'number' ? (
                                                                        <InputNumber min={min} max={max} step={step} className="w-full" />
                                                                    ) : fieldType === 'boolean' ? (
                                                                        <Select options={[{ label: 'True', value: 'True' }, { label: 'False', value: 'False' }]} className="w-full" />
                                                                    ) : (
                                                                        <Input placeholder="Value" className="text-sm" />
                                                                    )}
                                                                </Form.Item>
                                                                {constraintText && (
                                                                    <span className="text-xs text-gray-400 font-mono">{constraintText}</span>
                                                                )}
                                                            </div>

                                                            {/* Desc Input + Remove */}
                                                            <div className="w-1/4 flex items-center gap-2">
                                                                <div className="flex-1 text-xs text-gray-500 line-clamp-2" title={desc}>
                                                                    {(!isCustom && desc) ? desc : (
                                                                        <Form.Item
                                                                            {...restField}
                                                                            name={[name, 'desc']}
                                                                            className="mb-0"
                                                                        >
                                                                            <Input placeholder="说明" className="text-xs border-none bg-transparent p-0 placeholder-gray-300" />
                                                                        </Form.Item>
                                                                    )}
                                                                </div>
                                                                <MinusCircleOutlined
                                                                    onClick={() => remove(name)}
                                                                    className="text-gray-400 hover:text-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity ml-2"
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                <div className="px-6 py-3 bg-gray-50/30 border-t border-gray-100">
                                                    <ButtonPro type="dashed" onClick={() => add({ isCustom: true })} block icon={<PlusOutlined />} size="middle">
                                                        添加自定义参数
                                                    </ButtonPro>
                                                </div>
                                            </>
                                        )}
                                    </Form.List>
                                </div>
                            </div>
                        </div>

                        {/* Env Vars - Restored to inside Section 2 */}
                        <div className="mb-6">
                            <div className="text-sm font-medium text-gray-700 mb-3">环境变量配置</div>
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <div className="flex bg-gray-50 border-b border-gray-200 px-4 py-3 text-xs font-medium text-gray-500">
                                    <div className="w-5/12">参数名称</div>
                                    <div className="w-5/12">配置</div>
                                    <div className="w-2/12">说明</div>
                                </div>

                                <div className="bg-white divide-y divide-gray-100">
                                    {/* Platform Defaults */}
                                    {['AI_NEXUS_CODE', 'AI_NEXUS_USERDATA', 'AI_NEXUS_OUTPUT', 'AI_NEXUS_TEAMDATA'].map((key) => {
                                        const pathMap: Record<string, string> = {
                                            'AI_NEXUS_CODE': '/home/mindreon-dev/code',
                                            'AI_NEXUS_USERDATA': '/home/mindreon-dev/userdata',
                                            'AI_NEXUS_OUTPUT': '/home/mindreon-dev/outputs',
                                            'AI_NEXUS_TEAMDATA': '/home/mindreon-dev/teamdata'
                                        };
                                        const descMap: Record<string, string> = {
                                            'AI_NEXUS_CODE': '代码文件夹',
                                            'AI_NEXUS_USERDATA': '个人文件夹',
                                            'AI_NEXUS_OUTPUT': '输出文件夹',
                                            'AI_NEXUS_TEAMDATA': '共享文件夹'
                                        };
                                        return (
                                            <div key={key} className="flex px-4 py-3 items-center hover:bg-gray-50/50 transition-colors">
                                                <div className="w-5/12 pr-4">
                                                    <div className="text-sm text-gray-700 font-mono">{key}</div>
                                                </div>
                                                <div className="w-5/12 pr-4">
                                                    <Input value={pathMap[key]} disabled className="!bg-gray-50 !text-gray-500 text-xs font-mono border-gray-200" />
                                                </div>
                                                <div className="w-2/12 text-xs text-gray-400">
                                                    {descMap[key]}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {/* Custom Env Vars */}
                                    <Form.List name="env">
                                        {(fields, { add, remove }) => (
                                            <>
                                                {fields.map(({ key, name, ...restField }) => (
                                                    <div key={key} className="flex px-4 py-3 items-center hover:bg-gray-50/50 transition-colors group">
                                                        <div className="w-5/12 pr-4">
                                                            <Form.Item
                                                                {...restField}
                                                                name={[name, 'key']}
                                                                className="mb-0"
                                                                rules={[{ required: true, message: 'Variable Key' }]}
                                                            >
                                                                <Input placeholder="KEY" className="font-mono text-sm" />
                                                            </Form.Item>
                                                        </div>
                                                        <div className="w-5/12 pr-4">
                                                            <Form.Item
                                                                {...restField}
                                                                name={[name, 'value']}
                                                                className="mb-0"
                                                                rules={[{ required: true, message: 'Value' }]}
                                                            >
                                                                <Input placeholder="Value" className="font-mono text-sm" />
                                                            </Form.Item>
                                                        </div>
                                                        <div className="w-2/12 flex items-center justify-between">
                                                            <span className="text-xs text-gray-400 italic">自定义</span>
                                                            <MinusCircleOutlined onClick={() => remove(name)} className="text-gray-400 hover:text-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity" />
                                                        </div>
                                                    </div>
                                                ))}
                                                <div className="px-4 py-3 bg-gray-50/30 border-t border-gray-100">
                                                    <ButtonPro type="dashed" onClick={() => add()} block icon={<PlusOutlined />} size="middle">
                                                        添加自定义环境变量
                                                    </ButtonPro>
                                                </div>
                                            </>
                                        )}
                                    </Form.List>
                                </div>
                            </div>
                        </div>

                        {/* Startup Command - Restored */}
                        <div className="pt-4 border-t border-gray-100">
                            <div className="text-sm font-medium text-gray-700 mb-2">Startup Command (启动命令)</div>
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <Suspense fallback={<div className="h-24 bg-gray-900" />}>
                                    <MonacoEditor
                                        height="100px"
                                        language="shell"
                                        theme="vs-dark"
                                        value={Form.useWatch('command', form) || ''}
                                        onChange={(value) => form.setFieldValue('command', value)}
                                        options={{
                                            minimap: { enabled: false },
                                            fontSize: 13,
                                            scrollBeyondLastLine: false,
                                            wordWrap: 'on',
                                            automaticLayout: true,
                                            lineNumbers: 'off',
                                            folding: false,
                                            renderLineHighlight: 'none',
                                            overviewRulerBorder: false,
                                            hideCursorInOverviewRuler: true,
                                            scrollbar: { vertical: 'hidden', horizontal: 'auto' },
                                            padding: { top: 12, bottom: 12 },
                                        }}
                                    />
                                </Suspense>
                            </div>
                            <Form.Item name="command" noStyle rules={[{ required: true, message: '请输入启动命令' }]}>
                                <Input type="hidden" />
                            </Form.Item>
                        </div>
                    </CardPro>

                    {/* Section 3: Resource Config */}
                    {!hideResources && (
                        <CardPro
                            title={<><CloudServerOutlined className="mr-2 text-tech-purple" />资源配置</>}
                            className="shadow-sm"
                        >
                            <Row gutter={24}>
                                {/* Left Column: Resource Pool Card */}
                                <Col xs={24} lg={9}>
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="text-gray-500 text-sm">资源池 (Resource Pool)</div>
                                        <Button type="link" size="small" onClick={() => setIsResourcePoolModalOpen(true)}>选择资源池</Button>
                                    </div>
                                    <Form.Item name="resourcePool" noStyle>
                                        <ResourcePoolSelector
                                            open={isResourcePoolModalOpen}
                                            onOpenChange={setIsResourcePoolModalOpen}
                                        />
                                    </Form.Item>

                                    {/* Node Eligibility Button */}
                                    <div className="mt-2">
                                        <Button type="dashed" block onClick={() => setIsNodeListModalOpen(true)}>Available Nodes (可用节点)</Button>
                                        <NodeEligibilityList
                                            open={isNodeListModalOpen}
                                            onClose={() => setIsNodeListModalOpen(false)}
                                            nodes={mockNodes}
                                            required={{
                                                cpu: Form.useWatch('cpu', form) || 0,
                                                memory: Form.useWatch('memory', form) || 0,
                                                gpu: Form.useWatch('gpu', form) || 0,
                                                acceleratorModel: Form.useWatch('acceleratorModel', form),
                                            }}
                                        />
                                    </div>
                                </Col>

                                {/* Right Column: Configuration Inputs */}
                                <Col xs={24} lg={15}>
                                    <div className="space-y-4">
                                        {/* Architecture */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">计算架构</div>
                                            <div className="flex-1">
                                                <Form.Item
                                                    name="arch"
                                                    className="mb-0"
                                                    rules={[
                                                        { required: true, message: '请选择计算架构' },
                                                        ({ getFieldValue }) => ({
                                                            validator(_, value) {
                                                                const image = getFieldValue('image');
                                                                if (!image) return Promise.resolve();
                                                                const supported = getSupportedArchitectures(image);
                                                                if (!value || supported.includes(value)) {
                                                                    return Promise.resolve();
                                                                }
                                                                return Promise.reject(new Error(`当前镜像不支持该架构，仅支持: ${supported.join(', ')}`));
                                                            },
                                                        }),
                                                    ]}
                                                >
                                                    <Select placeholder="选择架构">
                                                        <Option value="amd64">AMD64 (x86_64)</Option>
                                                        <Option value="arm64">ARM64 (aarch64)</Option>
                                                    </Select>
                                                </Form.Item>
                                            </div>
                                        </div>

                                        {/* CPU */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">CPU</div>
                                            <div className="flex-1">
                                                <Form.Item name="cpu" className="mb-0">
                                                    <InputNumber min={1} max={poolInfo.cpuFree} addonAfter="Cores" className="w-full" />
                                                </Form.Item>
                                            </div>
                                        </div>

                                        {/* Memory */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">内存</div>
                                            <div className="flex-1">
                                                <Form.Item name="memory" className="mb-0">
                                                    <InputNumber min={1} max={poolInfo.memFree} addonAfter="GiB" className="w-full" />
                                                </Form.Item>
                                            </div>
                                        </div>

                                        {/* Accelerator */}
                                        {poolInfo.accelerators.length > 0 && (
                                            <>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-32 text-right text-gray-600 font-medium shrink-0">加速卡型号</div>
                                                    <div className="flex-1">
                                                        <Form.Item name="acceleratorModel" rules={[{ required: true }]} className="mb-0">
                                                            <Select
                                                                options={poolInfo.accelerators.map(a => ({
                                                                    label: a.label,
                                                                    value: a.value
                                                                }))}
                                                                disabled={poolInfo.accelerators.length === 1}
                                                            />
                                                        </Form.Item>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-32 text-right text-gray-600 font-medium shrink-0">加速卡数量</div>
                                                    <div className="flex-1">
                                                        <Form.Item name="gpu" className="mb-0">
                                                            <InputNumber
                                                                min={0}
                                                                max={(() => {
                                                                    const selected = poolInfo.accelerators.find(a => (a.model || a.type) === acceleratorModel);
                                                                    return selected ? (selected.total - selected.used) : 0;
                                                                })()}
                                                                addonAfter="Cards"
                                                                className="w-full"
                                                            />
                                                        </Form.Item>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        {/* Network */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">网卡接口</div>
                                            <div className="flex-1">
                                                <Form.Item name="network" className="mb-0">
                                                    <Select placeholder="选择网络接口">
                                                        <Option value="eth0">eth0 (Default)</Option>
                                                        <Option value="ib0">InfiniBand (ib0)</Option>
                                                    </Select>
                                                </Form.Item>
                                            </div>
                                        </div>

                                        {/* Replicas */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-32 text-right text-gray-600 font-medium shrink-0">
                                                <div className="flex items-center justify-end gap-1">
                                                    实例数量
                                                    {(() => {
                                                        const cpu = Form.useWatch('cpu', form) || 0;
                                                        const mem = Form.useWatch('memory', form) || 0;
                                                        const gpu = Form.useWatch('gpu', form) || 0;

                                                        let maxReplicas = 999;
                                                        if (cpu > 0) maxReplicas = Math.min(maxReplicas, Math.floor(poolInfo.cpuFree / cpu));
                                                        if (mem > 0) maxReplicas = Math.min(maxReplicas, Math.floor(poolInfo.memFree / mem));

                                                        // Check accelerator limit
                                                        if (gpu > 0 && acceleratorModel) {
                                                            const selected = poolInfo.accelerators.find(a => (a.model || a.type) === acceleratorModel);
                                                            if (selected) {
                                                                const free = selected.total - selected.used;
                                                                maxReplicas = Math.min(maxReplicas, Math.floor(free / gpu));
                                                            }
                                                        }

                                                        maxReplicas = Math.max(0, maxReplicas);

                                                        return <span className="text-xs text-tech-blue bg-blue-50 px-1 py-0.5 rounded">Max: {maxReplicas}</span>;
                                                    })()}
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <Form.Item
                                                    name="replicas"
                                                    initialValue={1}
                                                    className="mb-0"
                                                >
                                                    <InputNumber min={1} className="w-full" />
                                                </Form.Item>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        </CardPro>
                    )}
                </div>
            </Form >

            {/* Common Config Modal */}
            < CommonConfigModal
                open={isCommonConfigModalOpen}
                onClose={() => setIsCommonConfigModalOpen(false)}
                onSelect={handleLoadCommonConfig}
            />

            {/* Save Config Modal */}
            < SaveConfigModal
                open={isSaveConfigModalOpen}
                onClose={() => setIsSaveConfigModalOpen(false)}
                config={form.getFieldsValue()}
            />
        </>
    );
};

export default JobConfigForm;
