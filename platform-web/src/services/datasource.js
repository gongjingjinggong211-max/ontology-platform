import api from './api';

export const datasourceApi = {
  list: (projectId, params) => api.get(`/projects/${projectId}/datasources`, { params }),
  get: (projectId, id) => api.get(`/projects/${projectId}/datasources/${id}`),
  create: (projectId, data) => api.post(`/projects/${projectId}/datasources`, data),
  update: (projectId, id, data) => api.put(`/projects/${projectId}/datasources/${id}`, data),
  delete: (projectId, id) => api.delete(`/projects/${projectId}/datasources/${id}`),
  testConnection: (projectId, id) => api.post(`/projects/${projectId}/datasources/${id}/test`),
  previewSchema: (projectId, id) => api.get(`/projects/${projectId}/datasources/${id}/schema`),
};
