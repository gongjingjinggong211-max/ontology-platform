import api from './api';

export const entityApi = {
  list: (projectId, params) => api.get(`/projects/${projectId}/ontology/entities`, { params }),
  tree: (projectId) => api.get(`/projects/${projectId}/ontology/entities/tree`),
  get: (projectId, id) => api.get(`/projects/${projectId}/ontology/entities/${id}`),
  create: (projectId, data) => api.post(`/projects/${projectId}/ontology/entities`, data),
  update: (projectId, id, data) => api.put(`/projects/${projectId}/ontology/entities/${id}`, data),
  delete: (projectId, id) => api.delete(`/projects/${projectId}/ontology/entities/${id}`),
};

export const attributeApi = {
  listByEntity: (projectId, entityId) => api.get(`/projects/${projectId}/ontology/entities/${entityId}/attributes`),
  create: (projectId, entityId, data) => api.post(`/projects/${projectId}/ontology/entities/${entityId}/attributes`, data),
  update: (projectId, entityId, id, data) => api.put(`/projects/${projectId}/ontology/entities/${entityId}/attributes/${id}`, data),
  delete: (projectId, entityId, id) => api.delete(`/projects/${projectId}/ontology/entities/${entityId}/attributes/${id}`),
  mapToField: (projectId, entityId, attrId, fieldId, rule) =>
    api.post(`/projects/${projectId}/ontology/entities/${entityId}/attributes/${attrId}/mapping`, { metaAttributeId: fieldId, transformRule: rule }),
};

export const activityApi = {
  list: (projectId) => api.get(`/projects/${projectId}/ontology/activities`),
  create: (projectId, data) => api.post(`/projects/${projectId}/ontology/activities`, data),
  update: (projectId, id, data) => api.put(`/projects/${projectId}/ontology/activities/${id}`, data),
  delete: (projectId, id) => api.delete(`/projects/${projectId}/ontology/activities/${id}`),
};

export const versionApi = {
  list: (projectId) => api.get(`/projects/${projectId}/ontology/versions`),
  publish: (projectId, versionId) => api.post(`/projects/${projectId}/ontology/versions/${versionId}/publish`),
  export: (projectId, versionId, format) =>
    api.get(`/projects/${projectId}/ontology/versions/${versionId}/export`, { params: { format }, responseType: 'blob' }),
};
