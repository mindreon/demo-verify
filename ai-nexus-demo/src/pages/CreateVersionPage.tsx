import React from 'react';
import { Form, Input, Breadcrumb, message, Select, Row, Col, Alert } from 'antd';
import { Link, useNavigate, useParams } from 'react-router-dom';
import JobConfigForm from '../components/features/JobConfigForm';
import type { JobConfigValues } from '../components/features/JobConfigForm';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';
import { getInferenceService } from '../data/mockInference';
import { InfoCircleOutlined } from '@ant-design/icons';

// 版本类型选项
const versionTypeOptions = [
    { value: 'canary', label: '灰度版本', description: '用于验证新功能，需手动分配流量' },
    { value: 'ab', label: 'AB测试版本', description: '独立流量，随机接收部分请求进行对比测试' },
    { value: 'custom', label: '自定义版本', description: '用于特定场景的定制版本' },
];

const CreateVersionPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [form] = Form.useForm<JobConfigValues>();
    const [versionForm] = Form.useForm();
    const [versionType, setVersionType] = React.useState('canary');

    const service = getInferenceService(id || '');

    if (!service) {
        return (
            <PageContainer>
                <div className="text-center py-20 text-gray-500">推理服务不存在</div>
            </PageContainer>
        );
    }

    const handleCreate = () => {
        Promise.all([
            form.validateFields(),
            versionForm.validateFields()
        ]).then(([configValues, versionValues]) => {
            console.log('Config values:', configValues);
            console.log('Version values:', versionValues);
            message.success('版本创建请求已提交');
            navigate(`/inference/${id}`);
        }).catch(info => {
            console.log('Validate Failed:', info);
        });
    };

    const isABTest = versionType === 'ab';

    return (
        <PageContainer>
            <Breadcrumb items={[
                { title: <Link to="/inference">推理服务</Link> },
                { title: <Link to={`/inference/${id}`}>{service.name}</Link> },
                { title: '新建版本' }
            ]} className="mb-6" />

            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">新建版本</h1>
                    <p className="text-gray-500 mt-2">为 <span className="font-medium text-tech-blue">{service.name}</span> 创建新的服务版本</p>
                </div>

                <div className="mb-24 space-y-6">
                    {/* 版本基础信息 */}
                    <CardPro title="版本信息" className="shadow-sm">
                        <Form form={versionForm} layout="vertical">
                            <Row gutter={24}>
                                <Col span={12}>
                                    <Form.Item
                                        label="版本名称"
                                        name="versionName"
                                        rules={[{ required: true, message: '请输入版本名称' }]}
                                    >
                                        <Input placeholder="例如：v1.2.0-beta 或 灰度版本" className="rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        label="版本类型"
                                        name="versionType"
                                        initialValue="canary"
                                        rules={[{ required: true }]}
                                    >
                                        <Select
                                            options={versionTypeOptions}
                                            className="rounded-lg"
                                            onChange={(value) => setVersionType(value)}
                                            optionRender={(option) => (
                                                <div>
                                                    <div className="font-medium">{option.data.label}</div>
                                                    <div className="text-xs text-gray-400">{option.data.description}</div>
                                                </div>
                                            )}
                                        />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row gutter={24}>
                                <Col span={12}>
                                    <Form.Item
                                        label="初始副本数 (Replicas)"
                                        name="replicas"
                                        initialValue={1}
                                    >
                                        <Input type="number" min={1} max={10} className="rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="版本描述" name="description">
                                        <Input placeholder="可选，描述此版本的变更内容" className="rounded-lg" />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </Form>
                    </CardPro>

                    {/* 流量提示 */}
                    {isABTest ? (
                        <Alert
                            message="AB测试版本 - 独立流量"
                            description={
                                <div>
                                    <p>AB测试版本使用<span className="font-bold text-blue-600">独立的流量通道</span>，不参与其他版本的40%流量分配。</p>
                                    <p className="mt-1">系统会随机将部分请求分流到AB测试版本，用于与主版本进行效果对比。</p>
                                </div>
                            }
                            type="info"
                            showIcon
                            icon={<InfoCircleOutlined />}
                        />
                    ) : (
                        <Alert
                            message="流量配置提示"
                            description={
                                <div>
                                    <p>新版本启动后<span className="font-bold text-orange-600">不会自动分配流量</span>，以避免影响线上服务。</p>
                                    <p className="mt-1">版本启动成功后，请前往 <span className="font-medium text-tech-blue">「流量配置」</span> 页面手动调整各版本的流量权重。</p>
                                </div>
                            }
                            type="warning"
                            showIcon
                            icon={<InfoCircleOutlined />}
                        />
                    )}

                    {/* 模型和资源配置 - 复用 JobConfigForm */}
                    <JobConfigForm form={form} />
                </div>

                {/* Footer Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 py-4 px-8 bg-white/80 backdrop-blur-md border-t border-gray-200 flex justify-end gap-4 z-50 shadow-[0_-4px_6px_rgba(0,0,0,0.02)]">
                    <ButtonPro size="large" onClick={() => navigate(`/inference/${id}`)}>取消</ButtonPro>
                    <ButtonPro size="large" type="primary" gradient onClick={handleCreate}>创建版本</ButtonPro>
                </div>
            </div>
        </PageContainer>
    );
};

export default CreateVersionPage;
