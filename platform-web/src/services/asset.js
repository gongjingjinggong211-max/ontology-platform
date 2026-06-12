import api from './api';

export const metadataApi = {
  listClasses: (projectId, params) => api.get(`/projects/${projectId}/metadata/classes`, { params }),
  getClass: (projectId, id) => api.get(`/projects/${projectId}/metadata/classes/${id}`),
  listAttributes: (projectId, classId) => api.get(`/projects/${projectId}/metadata/classes/${classId}/attributes`),
};

export const lineageApi = {
  list: (projectId, params) => api.get(`/projects/${projectId}/lineage`, { params }),
  getGraph: (projectId, attributeId) => api.get(`/projects/${projectId}/lineage/graph`, { params: { attributeId } }),
  impactAnalysis: (projectId, attributeId) => api.get(`/projects/${projectId}/lineage/impact/${attributeId}`),
};

export const glossaryApi = {
  list: (projectId, params) => api.get(`/projects/${projectId}/glossary`, { params }),
  create: (projectId, data) => api.post(`/projects/${projectId}/glossary`, data),
  update: (projectId, id, data) => api.put(`/projects/${projectId}/glossary/${id}`, data),
  delete: (projectId, id) => api.delete(`/projects/${projectId}/glossary/${id}`),
};
