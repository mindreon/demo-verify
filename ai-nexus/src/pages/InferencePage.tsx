import React from 'react';
import { Space, Badge } from 'antd';
import { PlusOutlined, ReloadOutlined, RocketOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import TablePro from '../components/base/TablePro';
import ButtonPro from '../components/base/ButtonPro';

const InferencePage: React.FC = () => {
    const navigate = useNavigate();

    const columns = [
        { title: '服务名称', dataIndex: 'name', key: 'name', render: (t: string) => <a href="#" className="font-medium text-tech-blue hover:underline">{t}</a> },
        {
            title: '服务分组',
            dataIndex: 'group',
            key: 'group',
            render: (text: string) => <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded text-xs">{text}</span>
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (s: string) => <Badge status={s === 'Healthy' ? 'success' : 'processing'} text={s} />
        },
        { title: '副本数', dataIndex: 'replicas', key: 'replicas' },
        { title: '模型版本', dataIndex: 'version', key: 'version' },
        { title: '发布策略', dataIndex: 'strategy', key: 'strategy', render: (t: string) => <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-xs">{t}</span> },
        { title: '访问地址', dataIndex: 'url', key: 'url', render: (t: string) => <a href={t} target="_blank" rel="noreferrer" className="text-tech-blue hover:underline font-mono text-xs">{t}</a> },
        {
            title: '操作',
            key: 'action',
            render: () => (
                <Space size="middle">
                    <ButtonPro type="link" size="small" className="p-0 text-tech-blue">监控</ButtonPro>
                    <ButtonPro type="link" size="small" className="p-0 text-gray-500">扩缩容</ButtonPro>
                    <ButtonPro type="link" size="small" danger className="p-0">下线</ButtonPro>
                </Space>
            )
        }
    ];

    const data = [
        { key: '1', name: 'Llama2-Chat-Prod', group: 'AIGC-Prod', status: 'Healthy', replicas: '4/4', version: 'v1.2.0', strategy: 'Gray (20%)', url: 'http://inference.ai-nexus.com/v1/chat/completions' },
        { key: '2', name: 'Stable-Diffusion-XL', group: 'Experimental', status: 'Scaling', replicas: '2/8', version: 'v0.9.5', strategy: 'Standard', url: 'http://inference.ai-nexus.com/v1/images/generations' },
    ];

    return (
        <PageContainer maxWidth="max-w-full">
            <CardPro
                className="min-h-[600px] shadow-sm"
                title={
                    <div className="flex items-center gap-4">
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-tech-purple">
                            推理服务
                        </span>
                        <RocketOutlined className="text-tech-blue" />
                    </div>
                }
                extra={
                    <Space>
                        <ButtonPro icon={<ReloadOutlined />}>刷新</ButtonPro>
                        <ButtonPro type="primary" icon={<PlusOutlined />} gradient onClick={() => navigate('/inference/new')}>
                            部署服务
                        </ButtonPro>
                    </Space>
                }
            >
                <TablePro dataSource={data} columns={columns} pagination={{ pageSize: 10 }} />
            </CardPro>
        </PageContainer>
    );
};

export default InferencePage;
