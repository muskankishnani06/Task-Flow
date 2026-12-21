import api from './api.js';

export const dashboardService = {
  getStats: async () => (await api.get('/dashboard/stats')).data,
};
