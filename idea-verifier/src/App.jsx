import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ServiceList from './pages/ServiceList';
import ServiceCreate from './pages/ServiceCreate';
import Library from './pages/Library';
import { Resources } from './pages/Placeholders';

// Wrapper components to pass props via Component prop
const ModelLibrary = () => <Library type="Models" />;
const DatasetLibrary = () => <Library type="Datasets" />;
const ImageResources = () => <Resources type="Images" />;

const App = () => {
  return (
    <Routes>
      <Route path="/" Component={MainLayout}>
        <Route index Component={ServiceList} />
        <Route path="create-service" Component={ServiceCreate} />
        <Route path="lib/models" Component={ModelLibrary} />
        <Route path="lib/datasets" Component={DatasetLibrary} />
        <Route path="resources/images" Component={ImageResources} />
      </Route>
    </Routes>
  );
};

export default App;
