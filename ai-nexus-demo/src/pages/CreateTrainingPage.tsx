import React, { useState } from 'react';
import { Form, Breadcrumb, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { FolderOpenOutlined } from '@ant-design/icons';
import JobConfigForm from '../components/features/JobConfigForm';
import type { JobConfigValues } from '../components/features/JobConfigForm';
import CommonConfigModal from '../components/features/CommonConfigModal';
import PageContainer from '../components/base/PageContainer';
import ButtonPro from '../components/base/ButtonPro';



const CreateTrainingPage: React.FC = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm<JobConfigValues>();
    const [isCommonConfigModalOpen, setIsCommonConfigModalOpen] = useState(false);

    const handleLoadCommonConfig = (config: Partial<JobConfigValues>) => {
        form.setFieldsValue(config);
    };

    const handleCreate = () => {
        form.validateFields().then(values => {
            console.log('Received values:', values);
            message.success('训练任务已提交');
            navigate('/training');
        }).catch(info => {
            console.log('Validate Failed:', info);
        });
    };

    return (
        <PageContainer>
            <Breadcrumb items={[
                { title: <Link to="/training">训练与评估</Link> },
                { title: '新建训练任务' }
            ]} className="mb-6" />

            <div className="max-w-7xl mx-auto">
                <div className="mb-8 flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">新建训练任务</h1>
                        <p className="text-gray-500 mt-2">配置计算资源、镜像与超参数以启动新的训练作业</p>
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
                    <JobConfigForm form={form} />


                </div>

                {/* Footer Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 py-4 px-8 bg-white/80 backdrop-blur-md border-t border-gray-200 flex justify-end gap-4 z-50 shadow-[0_-4px_6px_rgba(0,0,0,0.02)]">
                    <ButtonPro size="large" onClick={() => navigate('/training')}>取消</ButtonPro>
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

export default CreateTrainingPage;
