import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const userAPI = {
  getProfile: () => api.get('/user/profile'),
};

export const earningsAPI = {
  getAll: () => api.get('/earnings'),
  getByUserId: (userId) => api.get(`/earnings/${userId}`),
  add: (data) => api.post('/earnings', data),
};

export const claimsAPI = {
  getAll: () => api.get('/claims'),
  getByUserId: (userId) => api.get(`/claims/${userId}`),
  create: (data) => api.post('/claims', data),
};

export const plansAPI = {
  getAll: () => api.get('/plans'),
  getMyPlan: () => api.get('/plans/my-plan'),
  enroll: (planId) => api.post('/plans/enroll', { planId }),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getUserDetails: (id) => api.get(`/admin/user/${id}`),
  getClaims: (status) => api.get('/admin/claims', { params: status ? { status } : {} }),
  approveClaim: (id) => api.put(`/admin/claims/${id}/approve`),
  rejectClaim: (id) => api.put(`/admin/claims/${id}/reject`),
};

export default api;
