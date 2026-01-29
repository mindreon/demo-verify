import React from 'react';
import { Tag, Space, Typography, Input, Tabs, List, Descriptions, Breadcrumb, Row, Col } from 'antd';
import { CloudUploadOutlined, SearchOutlined, FileTextOutlined, HistoryOutlined, AppstoreAddOutlined } from '@ant-design/icons';
import { Link, Routes, Route, useParams, useNavigate } from 'react-router-dom';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';
import CardPro from '../components/base/CardPro';
import PageContainer from '../components/base/PageContainer';

const { Paragraph } = Typography;

// Mock Data ... (retained)

// ... ModelList and ModelDetail components ...

const ModelPage: React.FC = () => {
    return (
        <Routes>
            <Route index element={<ModelList />} />
            <Route path=":id" element={<ModelDetail />} />
        </Routes>
    );
};

export default ModelPage;

// Mock Data
const models = [
    { key: '1', name: 'Llama-2-7b-chat', version: 'v2.0', format: 'Safetensors', size: '13.5GB', updated: '2h ago', author: 'Meta' },
    { key: '2', name: 'Stable-Diffusion-XL', version: 'v1.0', format: 'ONNX', size: '6.9GB', updated: '1d ago', author: 'StabilityAI' },
    { key: '3', name: 'Bert-Base-Chinese', version: 'v1.5', format: 'PyTorch', size: '420MB', updated: '3d ago', author: 'Google' },
];

const ModelList: React.FC = () => {
    const navigate = useNavigate();
    return (
        <PageContainer>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                        模型仓库 (Model Registry)
                    </h1>
                    <p className="text-gray-500 mt-1">管理和版本化您的 AI 模型资产</p>
                </div>
            </div>

            <TablePro
                dataSource={models}
                storageKey="models"
                cardTitle={<><AppstoreAddOutlined className="mr-2 text-tech-blue" />模型列表</>}
                toolbar={
                    <Space>
                        <Input placeholder="搜索模型..." prefix={<SearchOutlined className="text-gray-400" />} className="w-64 rounded-lg bg-white/50 backdrop-blur-sm" />
                        <ButtonPro type="primary" icon={<CloudUploadOutlined />}>注册新模型</ButtonPro>
                    </Space>
                }
                columns={[
                    {
                        title: '模型名称', dataIndex: 'name',
                        render: (t, r) => (
                            <Space>
                                <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-tech-blue">
                                    <AppstoreAddOutlined />
                                </div>
                                <a onClick={() => navigate(`/models/${r.key}`)} className="font-medium text-gray-700 hover:text-tech-blue">{t}</a>
                            </Space>
                        )
                    },
                    { title: '最新版本', dataIndex: 'version', render: t => <Tag color="blue" bordered={false} className="px-2 py-0.5 rounded-full">{t}</Tag> },
                    { title: '格式', dataIndex: 'format', render: t => <Tag bordered={false} className="bg-gray-100 text-gray-500">{t}</Tag> },
                    { title: '大小', dataIndex: 'size' },
                    { title: '更新时间', dataIndex: 'updated', render: t => <span className="text-gray-400">{t}</span> },
                    { title: '发布者', dataIndex: 'author', render: t => <span className="font-medium">{t}</span> },
                    { title: '操作', render: () => <ButtonPro type="link" className="text-tech-blue p-0">管理</ButtonPro> }
                ]}
            />
        </PageContainer>
    );
};

const ModelDetail: React.FC = () => {
    const { id } = useParams();
    const model = models.find(m => m.key === id) || models[0];

    return (
        <PageContainer>
            <Breadcrumb items={[
                { title: <Link to="/models">模型仓库</Link> },
                { title: model.name }
            ]} className="mb-6" />

            <Row gutter={24}>
                <Col span={16}>
                    <CardPro className="mb-6 shadow-sm">
                        <div className="flex items-start mb-6">
                            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl shadow-lg mr-6">
                                <AppstoreAddOutlined />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-1">{model.name}</h2>
                                <div className="text-gray-500 flex items-center gap-2 mb-3">
                                    <span>由 <span className="text-gray-800 font-medium">{model.author}</span> 发布</span>
                                    <span>•</span>
                                    <span>{model.updated}</span>
                                </div>
                                <div className="flex gap-2">
                                    <Tag bordered={false} className="bg-blue-50 text-blue-600 px-3 py-1">{model.format}</Tag>
                                    <Tag bordered={false} className="bg-gray-100 text-gray-600 px-3 py-1">{model.size}</Tag>
                                    <Tag bordered={false} color="green" className="px-3 py-1">Public</Tag>
                                </div>
                            </div>
                        </div>
                        <Paragraph className="text-gray-600 leading-relaxed text-lg">
                            Llama 2 is a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters.
                            This is the {model.name} version.
                        </Paragraph>
                    </CardPro>

                    <CardPro title="模型文件 & 版本" className="shadow-sm">
                        <Tabs items={[
                            {
                                key: 'files', label: <span className="flex items-center gap-2"><FileTextOutlined />文件浏览</span>,
                                children: (
                                    <List itemLayout="horizontal" dataSource={[
                                        { name: 'config.json', size: '2KB' },
                                        { name: 'pytorch_model.bin', size: '13.4GB' },
                                        { name: 'tokenizer.model', size: '500KB' },
                                    ]} renderItem={item => (
                                        <List.Item actions={[<ButtonPro type="link" className="text-tech-blue">下载</ButtonPro>]}>
                                            <List.Item.Meta
                                                avatar={<FileTextOutlined className="text-gray-400 text-xl" />}
                                                title={<span className="font-medium text-gray-700">{item.name}</span>}
                                                description={<span className="text-xs text-gray-400">{item.size}</span>}
                                            />
                                        </List.Item>
                                    )} />
                                )
                            },
                            {
                                key: 'history', label: <span className="flex items-center gap-2"><HistoryOutlined />版本历史</span>,
                                children: (
                                    <List itemLayout="vertical" dataSource={[
                                        { ver: 'v2.0', date: '2023-10-01', note: 'Updated weights for better Chinese support' },
                                        { ver: 'v1.0', date: '2023-09-15', note: 'Initial release' },
                                    ]} renderItem={item => (
                                        <List.Item extra={<ButtonPro size="small">回滚</ButtonPro>}>
                                            <List.Item.Meta
                                                title={<Space><Tag color="geekblue" bordered={false}>{item.ver}</Tag> <span className="text-gray-400 text-sm">{item.date}</span></Space>}
                                                description={item.note}
                                            />
                                        </List.Item>
                                    )} />
                                )
                            }
                        ]} />
                    </CardPro>
                </Col>
                <Col span={8}>
                    <CardPro title="元数据" className="shadow-sm h-fit">
                        <Descriptions column={1} size="middle" contentStyle={{ fontWeight: 500 }} labelStyle={{ color: '#888' }}>
                            <Descriptions.Item label="License">MIT</Descriptions.Item>
                            <Descriptions.Item label="Framework">PyTorch 2.1</Descriptions.Item>
                            <Descriptions.Item label="Tags">
                                <div className="flex flex-wrap gap-1 mt-1">
                                    <Tag className="m-0">NLP</Tag>
                                    <Tag className="m-0">LLM</Tag>
                                    <Tag className="m-0">Chat</Tag>
                                </div>
                            </Descriptions.Item>
                            <Descriptions.Item label="Downloads">10k+</Descriptions.Item>
                        </Descriptions>
                    </CardPro>
                </Col>
            </Row>
        </PageContainer>
    );
};


