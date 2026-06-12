import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ProjectList from './pages/Project/ProjectList';
import DataSourceList from './pages/DataSource/DataSourceList';
import MetadataList from './pages/Asset/Metadata/MetadataList';
import LineageView from './pages/Asset/Lineage/LineageView';
import GlossaryList from './pages/Asset/Glossary/GlossaryList';
import EntityOntology from './pages/Ontology/Entity/EntityOntology';
import ActivityOntology from './pages/Ontology/Activity/ActivityOntology';
import GraphExplorer from './pages/Graph/GraphExplorer';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to="/projects" replace /> },
      { path: 'projects', element: <ProjectList /> },
      { path: 'datasource', element: <DataSourceList /> },
      { path: 'projects/:projectId/datasource', element: <DataSourceList /> },
      { path: 'asset/metadata', element: <MetadataList /> },
      { path: 'asset/lineage', element: <LineageView /> },
      { path: 'asset/glossary', element: <GlossaryList /> },
      { path: 'ontology/entity', element: <EntityOntology /> },
      { path: 'ontology/activity', element: <ActivityOntology /> },
      { path: 'graph', element: <GraphExplorer /> },
    ],
  },
  {
    path: '/login',
    element: <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <h2>Login Page</h2>
    </div>,
  },
]);

export default router;
