import React from 'react';
import { Tag, Space, Typography } from 'antd';
import {
    ContainerOutlined, CodeOutlined, SettingOutlined, DatabaseOutlined,
    AppstoreOutlined
} from '@ant-design/icons';
import type { JobConfigValues } from './JobConfigForm';
import { mockImages, archColors } from '../../data/mockImages';
import CardPro from '../base/CardPro';

const { Paragraph } = Typography;

interface ConfigPreviewProps {
    config: Partial<JobConfigValues>;
}

const ConfigPreview: React.FC<ConfigPreviewProps> = ({ config }) => {
    // 查找选中的镜像信息
    const selectedImage = config.image
        ? mockImages.find(img => `${img.name}:${img.version}` === config.image)
        : null;

    return (
        <div className="space-y-5">
            {/* 基础镜像 */}
            <CardPro
                title={
                    <span className="flex items-center gap-2">
                        <ContainerOutlined className="text-tech-blue" />
                        基础镜像
                    </span>
                }
                className="shadow-sm"
            >
                {selectedImage ? (
                    <div className="flex items-start gap-4 p-4 bg-gradient-to-br from-blue-50/50 to-purple-50/30 rounded-xl border border-blue-100">
                        <div className="w-16 h-16 rounded-xl bg-white shadow-sm flex items-center justify-center text-3xl flex-shrink-0">
                            {selectedImage.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold text-lg text-gray-800">{selectedImage.name}</span>
                                <Tag color="blue" className="ml-1">{selectedImage.version}</Tag>
                                <Tag color={selectedImage.source === 'platform' ? 'cyan' : 'orange'}>
                                    {selectedImage.source === 'platform' ? '平台镜像' : '个人镜像'}
                                </Tag>
                            </div>
                            <Paragraph className="text-gray-500 text-sm mb-3 !mb-2" ellipsis={{ rows: 2 }}>
                                {selectedImage.description || '暂无描述'}
                            </Paragraph>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-400">支持架构：</span>
                                {selectedImage.architectures.map(arch => (
                                    <Tag
                                        key={arch}
                                        color={archColors[arch] || 'default'}
                                        className="text-xs"
                                    >
                                        {arch}
                                    </Tag>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-gray-400 text-center py-8">
                        <ContainerOutlined className="text-3xl mb-2" />
                        <div>未选择镜像</div>
                    </div>
                )}
            </CardPro>

            {/* 模型和数据集 */}
            {(config.model || (config.dataset && config.dataset.length > 0)) && (
                <CardPro
                    title={
                        <span className="flex items-center gap-2">
                            <DatabaseOutlined className="text-purple-500" />
                            模型与数据
                        </span>
                    }
                    className="shadow-sm"
                >
                    <div className="grid grid-cols-2 gap-4">
                        {config.model && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <div className="text-xs text-gray-400 mb-1">加载模型</div>
                                <div className="font-medium text-gray-800 flex items-center gap-2">
                                    <AppstoreOutlined className="text-purple-500" />
                                    {config.model}
                                </div>
                            </div>
                        )}
                        {config.dataset && config.dataset.length > 0 && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <div className="text-xs text-gray-400 mb-1">加载数据集</div>
                                <div className="font-medium text-gray-800">
                                    <Space size={[4, 4]} wrap>
                                        {config.dataset.map((ds, idx) => (
                                            <Tag key={idx} color="purple">{ds}</Tag>
                                        ))}
                                    </Space>
                                </div>
                            </div>
                        )}
                    </div>
                </CardPro>
            )}

            {/* 参数配置 */}
            {config.params && config.params.length > 0 && (
                <CardPro
                    title={
                        <span className="flex items-center gap-2">
                            <SettingOutlined className="text-green-500" />
                            参数配置
                            <Tag className="ml-2">{config.params.length} 个参数</Tag>
                        </span>
                    }
                    className="shadow-sm"
                >
                    <div className="border rounded-lg overflow-hidden">
                        <div className="flex bg-gray-50 border-b px-4 py-3 text-sm font-medium text-gray-500">
                            <div className="w-1/3">参数名</div>
                            <div className="w-1/3">值</div>
                            <div className="w-1/3">说明</div>
                        </div>
                        <div className="divide-y max-h-[240px] overflow-y-auto">
                            {config.params.map((param, idx) => (
                                <div key={idx} className="flex px-4 py-3 text-sm hover:bg-gray-50/50">
                                    <div className="w-1/3 font-mono text-gray-700">{param.key}</div>
                                    <div className="w-1/3 text-tech-blue font-medium">{param.value}</div>
                                    <div className="w-1/3 text-gray-400 text-xs">{param.desc || '-'}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardPro>
            )}

            {/* 环境变量 */}
            {config.env && config.env.length > 0 && (
                <CardPro
                    title={
                        <span className="flex items-center gap-2">
                            <SettingOutlined className="text-orange-500" />
                            环境变量
                            <Tag className="ml-2">{config.env.length} 个变量</Tag>
                        </span>
                    }
                    className="shadow-sm"
                >
                    <div className="grid grid-cols-2 gap-3">
                        {config.env.map((env, idx) => (
                            <div key={idx} className="flex items-center bg-gray-50 rounded-lg px-4 py-2">
                                <span className="font-mono text-gray-600 mr-2">{env.key}</span>
                                <span className="text-gray-300 mr-2">=</span>
                                <span className="font-mono text-tech-blue truncate">{env.value}</span>
                            </div>
                        ))}
                    </div>
                </CardPro>
            )}

            {/* 启动命令 */}
            {config.command && (
                <CardPro
                    title={
                        <span className="flex items-center gap-2">
                            <CodeOutlined className="text-cyan-500" />
                            启动命令
                        </span>
                    }
                    className="shadow-sm"
                >
                    <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto whitespace-pre-wrap">
                        {config.command}
                    </div>
                </CardPro>
            )}
        </div>
    );
};

export default ConfigPreview;
