import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getMe: () => api.get('/auth/me'),
    getUsers: () => api.get('/auth/users'),
    updateUser: (id, data) => api.put(`/auth/users/${id}`, data),
    deleteUser: (id) => api.delete(`/auth/users/${id}`),
};

export const leadAPI = {
    getLeads: () => api.get('/leads'),
    createLead: (leadData) => api.post('/leads', leadData),
    updateStatus: (id, status) => api.patch(`/leads/${id}/status`, { status }),
    addInteraction: (id, interaction) => api.post(`/leads/${id}/interactions`, interaction),
};

export const analyticsAPI = {
    getStats: () => api.get('/analytics/stats'),
};

export default api;
