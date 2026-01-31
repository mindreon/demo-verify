import React, { useState } from 'react';
import { Form, Breadcrumb, message, Select } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { FolderOpenOutlined, DashboardOutlined } from '@ant-design/icons';
import JobConfigForm from '../components/features/JobConfigForm';
import type { JobConfigValues } from '../components/features/JobConfigForm';
import CommonConfigModal from '../components/features/CommonConfigModal';
import PageContainer from '../components/base/PageContainer';
import ButtonPro from '../components/base/ButtonPro';
import CardPro from '../components/base/CardPro';
import { mockTrainingJobs, mockFineTuneJobs } from '../data/mockJobs';

const CreateEvaluationPage: React.FC = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm<JobConfigValues>();
    const [isCommonConfigModalOpen, setIsCommonConfigModalOpen] = useState(false);

    const handleLoadCommonConfig = (config: Partial<JobConfigValues>) => {
        form.setFieldsValue(config);
    };

    const handleCreate = () => {
        form.validateFields().then(values => {
            console.log('Received values:', values);
            message.success('评估任务已提交');
            navigate('/evaluation');
        }).catch(info => {
            console.log('Validate Failed:', info);
        });
    };

    return (
        <PageContainer>
            <Breadcrumb items={[
                { title: <Link to="/evaluation">评估任务</Link> },
                { title: '新建评估任务' }
            ]} className="mb-6" />

            <div className="max-w-7xl mx-auto">
                <div className="mb-8 flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">新建评估任务</h1>
                        <p className="text-gray-500 mt-2">选择训练任务并配置评估参数以启动评估作业</p>
                    </div>
                    <ButtonPro
                        type="default"
                        icon={<FolderOpenOutlined />}
                        onClick={() => setIsCommonConfigModalOpen(true)}
                    >
                        从常用配置加载
                    </ButtonPro>
                </div>

                <div className="mb-24">
                    <JobConfigForm form={form}>
                        {/* Injected Training Selection */}
                        <CardPro
                            title={<><DashboardOutlined className="mr-2 text-tech-blue" />选择训练任务</>}
                            className="shadow-sm border-2 border-blue-50"
                        >
                            <Form.Item
                                label="关联任务"
                                name="targetJob"
                                help="可选择一个已完成的训练或微调任务进行评估 (可选)"
                            >
                                <Select
                                    placeholder="请选择关联任务"
                                    showSearch
                                    optionFilterProp="children"
                                >
                                    <Select.OptGroup label="训练任务">
                                        {mockTrainingJobs.map(job => (
                                            <Select.Option key={job.key} value={job.key}>
                                                <span className="font-medium mr-2">{job.name}</span>
                                                <span className="text-gray-400 text-xs">({job.key}) - {job.status}</span>
                                            </Select.Option>
                                        ))}
                                    </Select.OptGroup>
                                    <Select.OptGroup label="微调任务">
                                        {mockFineTuneJobs.map(job => (
                                            <Select.Option key={job.key} value={job.key}>
                                                <span className="font-medium mr-2">{job.name}</span>
                                                <span className="text-gray-400 text-xs">({job.key}) - {job.status}</span>
                                            </Select.Option>
                                        ))}
                                    </Select.OptGroup>
                                </Select>
                            </Form.Item>
                        </CardPro>
                    </JobConfigForm>
                </div>

                {/* Footer Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 py-4 px-8 bg-white/80 backdrop-blur-md border-t border-gray-200 flex justify-end gap-4 z-50 shadow-[0_-4px_6px_rgba(0,0,0,0.02)]">
                    <ButtonPro size="large" onClick={() => navigate('/evaluation')}>取消</ButtonPro>
                    <ButtonPro size="large" type="primary" gradient onClick={handleCreate}>提交任务</ButtonPro>
                </div>

                {/* Common Config Modal */}
                <CommonConfigModal
                    open={isCommonConfigModalOpen}
                    onClose={() => setIsCommonConfigModalOpen(false)}
                    onSelect={handleLoadCommonConfig}
                />
            </div>
        </PageContainer>
    );
};

export default CreateEvaluationPage;
