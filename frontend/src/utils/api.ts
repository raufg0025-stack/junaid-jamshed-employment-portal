import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken });
          const { token, refreshToken: newRefreshToken } = response.data;

          localStorage.setItem('token', token);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  changePassword: (data: any) => api.put('/auth/change-password', data),
};

// Jobs API
export const jobsAPI = {
  getAll: (params?: any) => api.get('/jobs', { params }),
  getById: (id: string) => api.get(`/jobs/${id}`),
  create: (data: any) => api.post('/jobs', data),
  update: (id: string, data: any) => api.put(`/jobs/${id}`, data),
  delete: (id: string) => api.delete(`/jobs/${id}`),
  getCategories: () => api.get('/jobs/categories'),
};

// Applications API
export const applicationsAPI = {
  apply: (data: any) => api.post('/applications', data),
  getMyApplications: (params?: any) => api.get('/applications', { params }),
  getById: (id: string) => api.get(`/applications/${id}`),
  withdraw: (id: string) => api.post(`/applications/${id}/withdraw`),
};

// Candidate API
export const candidateAPI = {
  getDashboard: () => api.get('/candidate/dashboard'),
  updateProfile: (data: any) => api.put('/candidate/profile', data),
  uploadResume: (data: FormData) => api.post('/candidate/resume', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getResumes: () => api.get('/candidate/resumes'),
  deleteResume: (id: string) => api.delete(`/candidate/resume/${id}`),
  setPrimaryResume: (id: string) => api.put(`/candidate/resume/${id}/primary`),
};

// HR API
export const hrAPI = {
  getDashboard: () => api.get('/hr/dashboard'),
  getCompany: () => api.get('/hr/company'),
  updateCompany: (data: any) => api.put('/hr/company', data),
  getJobApplications: (jobId: string, params?: any) => api.get(`/hr/applications/${jobId}`, { params }),
  updateApplicationStatus: (id: string, data: any) => api.put(`/hr/applications/${id}/status`, data),
  getAIRankedCandidates: (jobId: string) => api.get(`/hr/ranking/${jobId}`),
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getLogs: (params?: any) => api.get('/admin/logs', { params }),
  getAIStats: () => api.get('/admin/ai-stats'),
};

// AI API
export const aiAPI = {
  analyzeResume: (data: any) => api.post('/ai/analyze', data),
  getInterviewQuestions: (data: any) => api.post('/ai/interview-questions', data),
  getRecommendations: () => api.get('/ai/recommendations'),
  getSkillGap: (jobId: string) => api.get(`/ai/skill-gap/${jobId}`),
  chat: (data: any) => api.post('/ai/chat', data),
  getATSInsights: () => api.get('/ai/ats-insights'),
};

// Notifications API
export const notificationsAPI = {
  getAll: (params?: any) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};
