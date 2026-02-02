import React from 'react';
import { ConfigProvider, theme } from 'antd';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
// Pages
import DevEnvPage from './pages/DevEnvPage';
import CreateDevEnvPage from './pages/CreateDevEnvPage';
import TrainingPage from './pages/TrainingPage';
import CreateTrainingPage from './pages/CreateTrainingPage';
import FineTunePage from './pages/FineTunePage';
import CreateFineTunePage from './pages/CreateFineTunePage';
import InferencePage from './pages/InferencePage';
import CreateInferencePage from './pages/CreateInferencePage';
import InferenceDetailPage from './pages/InferenceDetailPage';
import InferencePlaygroundPage from './pages/InferencePlaygroundPage';
import InferenceVersionDetailPage from './pages/InferenceVersionDetailPage';
import CreateVersionPage from './pages/CreateVersionPage';
import AIProxyPage from './pages/AIProxyPage';
import ModelPage from './pages/ModelPage';
import DatasetPage from './pages/DatasetPage';
import CommonConfigPage from './pages/CommonConfigPage';
import EditConfigPage from './pages/EditConfigPage';
import JobDetailPage from './pages/JobDetailPage';
import ComputingResourcePage from './pages/ComputingResourcePage';
import EvaluationPage from './pages/EvaluationPage';
import CreateEvaluationPage from './pages/CreateEvaluationPage';
import ImageRegistryPage from './pages/ImageRegistryPage';
import ExperimentPage from './pages/ExperimentPage';
import ExperimentDetailPage from './pages/ExperimentDetailPage';

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        components: {
          Button: {
            borderRadius: 6,
            controlHeight: 36,
          },
          Card: {
            borderRadiusLG: 12,
          },
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Navigate to="/development" replace />} />
            <Route path="development" element={<DevEnvPage />} />
            <Route path="development/new" element={<CreateDevEnvPage />} />
            <Route path="development/:id" element={<JobDetailPage />} />
            <Route path="training" element={<TrainingPage />} />
            <Route path="training/new" element={<CreateTrainingPage />} />
            <Route path="training/:id" element={<JobDetailPage />} />
            <Route path="finetune" element={<FineTunePage />} />
            <Route path="finetune/new" element={<CreateFineTunePage />} />
            <Route path="finetune/:id" element={<JobDetailPage />} />
            <Route path="evaluation" element={<EvaluationPage />} />
            <Route path="evaluation/new" element={<CreateEvaluationPage />} />
            <Route path="evaluation/:id" element={<JobDetailPage />} />
            <Route path="compression/:id" element={<JobDetailPage />} />
            <Route path="deployment/:id" element={<JobDetailPage />} />
            <Route path="conversion/:id" element={<JobDetailPage />} />
            <Route path="experiments" element={<ExperimentPage />} />
            <Route path="experiments/:id" element={<ExperimentDetailPage />} />
            <Route path="inference" element={<InferencePage />} />
            <Route path="inference/new" element={<CreateInferencePage />} />
            <Route path="inference/:id" element={<InferenceDetailPage />} />
            <Route path="inference/:id/playground" element={<InferencePlaygroundPage />} />
            <Route path="inference/:id/version/new" element={<CreateVersionPage />} />
            <Route path="inference/:id/version/:versionId" element={<InferenceVersionDetailPage />} />
            <Route path="models/*" element={<ModelPage />} />
            <Route path="datasets/*" element={<DatasetPage />} />
            <Route path="images/*" element={<ImageRegistryPage />} />
            <Route path="configs" element={<CommonConfigPage />} />
            <Route path="configs/new" element={<EditConfigPage />} />
            <Route path="configs/:id/edit" element={<EditConfigPage />} />
            <Route path="resources" element={<ComputingResourcePage />} />
            <Route path="proxy" element={<AIProxyPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;

