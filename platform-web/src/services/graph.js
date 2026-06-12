import api from './api';

export const graphApi = {
  getEntityGraph: (projectId, entityId, depth = 2) =>
    api.get(`/projects/${projectId}/graph/entity/${entityId}`, { params: { depth } }),
  query: (projectId, cypher) =>
    api.post(`/projects/${projectId}/graph/query`, { query: cypher }),
  sparql: (projectId, sparql) =>
    api.post(`/projects/${projectId}/graph/sparql`, { query: sparql }),
  buildInstances: (projectId, entityId) =>
    api.post(`/projects/${projectId}/graph/build-instances/${entityId}`),
  exportRdf: (projectId, format) =>
    api.get(`/projects/${projectId}/graph/export`, { params: { format }, responseType: 'blob' }),
};
