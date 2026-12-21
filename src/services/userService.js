import api from './api.js';

export const userService = {
  getProfile: async () => (await api.get('/users/profile')).data,

  updateProfile: async (payload) => (await api.put('/users/profile', payload)).data,

  changePassword: async (payload) =>
    (await api.put('/users/change-password', payload)).data,
};
