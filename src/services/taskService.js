import api from './api.js';

// Empty filters should not be sent as `?status=&priority=`.
const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );

export const taskService = {
  getAll: async (params = {}) =>
    (await api.get('/tasks', { params: cleanParams(params) })).data,

  getById: async (taskId) => (await api.get(`/tasks/${taskId}`)).data,

  create: async (payload) => (await api.post('/tasks', payload)).data,

  update: async (taskId, payload) =>
    (await api.put(`/tasks/${taskId}`, payload)).data,

  remove: async (taskId) => (await api.delete(`/tasks/${taskId}`)).data,
};
