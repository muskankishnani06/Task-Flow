import api from './api.js';

// The API always returns { success, message, data }. These helpers return that
// whole envelope so AuthContext can read `response.data.user` consistently for
// register, login, and /auth/me.
export const authService = {
  register: async (payload) => (await api.post('/auth/register', payload)).data,

  login: async (payload) => (await api.post('/auth/login', payload)).data,

  logout: async () => (await api.post('/auth/logout')).data,

  getMe: async () => (await api.get('/auth/me')).data,
};
