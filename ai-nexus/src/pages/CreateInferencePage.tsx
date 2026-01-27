import React from 'react';
import { Form, Input, Breadcrumb, message, Switch, Row, Col } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import JobConfigForm from '../components/features/JobConfigForm';
import type { JobConfigValues } from '../components/features/JobConfigForm';
import PageContainer from '../components/base/PageContainer';
import CardPro from '../components/base/CardPro';
import ButtonPro from '../components/base/ButtonPro';

const CreateInferencePage: React.FC = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm<JobConfigValues>();

    const handleCreate = () => {
        form.validateFields().then(values => {
            console.log('Received values:', values);
            message.success('推理服务部署请求已提交');
            navigate('/inference');
        }).catch(info => {
            console.log('Validate Failed:', info);
        });
    };

    return (
        <PageContainer>
            <Breadcrumb items={[
                { title: <Link to="/inference">推理服务</Link> },
                { title: '部署新服务' }
            ]} className="mb-6" />

            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">部署推理服务</h1>
                    <p className="text-gray-500 mt-2">配置模型服务化 (Model Serving) 参数以启动在线推理端点</p>
                </div>

                <div className="mb-24">
                    <JobConfigForm form={form} />

                    <CardPro title="发布与扩缩容配置" className="mt-6 shadow-sm">
                        <Form layout="vertical" form={form}>
                            <Row gutter={24}>
                                <Col span={12}>
                                    <Form.Item label="初始副本数 (Replicas)" name="replicas" initialValue={1}>
                                        <Input type="number" min={1} max={10} className="rounded-lg" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="自动扩缩容 (Autoscaling)" name="autoscaling" valuePropName="checked">
                                        <Switch checkedChildren="ON" unCheckedChildren="OFF" defaultChecked />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </Form>
                    </CardPro>
                </div>

                {/* Footer Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 py-4 px-8 bg-white/80 backdrop-blur-md border-t border-gray-200 flex justify-end gap-4 z-50 shadow-[0_-4px_6px_rgba(0,0,0,0.02)]">
                    <ButtonPro size="large" onClick={() => navigate('/inference')}>取消</ButtonPro>
                    <ButtonPro size="large" type="primary" gradient onClick={handleCreate}>立即部署</ButtonPro>
                </div>
            </div>
        </PageContainer>
    );
};

export default CreateInferencePage;
