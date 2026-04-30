import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Automatically attach the JWT token to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server returns 401, clear storage and redirect to login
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

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login',    data),
  me:       ()     => api.get('/auth/me'),
};

// Task endpoints
export const tasksAPI = {
  getAll:      (params)     => api.get('/tasks',              { params }),
  getOne:      (id)         => api.get(`/tasks/${id}`),
  create:      (data)       => api.post('/tasks',             data),
  update:      (id, data)   => api.put(`/tasks/${id}`,        data),
  remove:      (id)         => api.delete(`/tasks/${id}`),
  patchStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
};

export default api;