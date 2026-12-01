import { apiClient } from './client';

export const authApi = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  logoutAll: () => apiClient.post('/auth/logout-all'),
  me: () => apiClient.get('/auth/me'),
  sendOtp: (data) => apiClient.post('/auth/send-otp', data),
  verifyOtp: (data) => apiClient.post('/auth/verify-otp', data),
  resendOtp: (data) => apiClient.post('/auth/resend-otp', data),
  forgotPassword: (data) => apiClient.post('/auth/forgot-password', data),
  resetPassword: (data) => apiClient.post('/auth/reset-password', data),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
  getSessions: () => apiClient.get('/auth/sessions'),
};

export const userApi = {
  getProfile: () => apiClient.get('/users/profile'),
  updateProfile: (data) => apiClient.patch('/users/profile', data),
  searchUsers: (params) => apiClient.get('/users', { params }),
  getMyTasks: (params) => apiClient.get('/users/me/tasks', { params }),
};

export const organizationApi = {
  listMyOrgs: () => apiClient.get('/organizations'),
  create: (data) => apiClient.post('/organizations', data),
  getById: (id) => apiClient.get(`/organizations/${id}`),
  update: (id, data) => apiClient.patch(`/organizations/${id}`, data),
  delete: (id) => apiClient.delete(`/organizations/${id}`),
  listMembers: (id, params) => apiClient.get(`/organizations/${id}/members`, { params }),
  addMemberDirect: (id, data) => apiClient.post(`/organizations/${id}/members`, data),
  updateMemberRole: (id, memberId, role) =>
    apiClient.patch(`/organizations/${id}/members/${memberId}/role`, { role }),
  removeMember: (id, memberId) =>
    apiClient.delete(`/organizations/${id}/members/${memberId}`),
  inviteMember: (id, data) => apiClient.post(`/organizations/${id}/invitations`, data),
  listInvitations: (id) => apiClient.get(`/organizations/${id}/invitations`),
  acceptInvitation: (token) => apiClient.post(`/organizations/invitations/${token}/accept`),
  rejectInvitation: (token) => apiClient.post(`/organizations/invitations/${token}/reject`),
};

export const teamApi = {
  list: (params) => apiClient.get('/teams', { params }),
  create: (data) => apiClient.post('/teams', data),
  getById: (id) => apiClient.get(`/teams/${id}`),
  update: (id, data) => apiClient.patch(`/teams/${id}`, data),
  delete: (id) => apiClient.delete(`/teams/${id}`),
  addMember: (id, userId) => apiClient.post(`/teams/${id}/members`, { userId }),
  removeMember: (id, userId) => apiClient.delete(`/teams/${id}/members/${userId}`),
  assignManager: (id, managerId) => apiClient.patch(`/teams/${id}/manager`, { managerId }),
  getWorkload: (id) => apiClient.get(`/teams/${id}/workload`),
};

export const projectApi = {
  list: (params) => apiClient.get('/projects', { params }),
  create: (data) => apiClient.post('/projects', data),
  getById: (id) => apiClient.get(`/projects/${id}`),
  update: (id, data) => apiClient.patch(`/projects/${id}`, data),
  changeStatus: (id, status) => apiClient.patch(`/projects/${id}/status`, { status }),
  delete: (id) => apiClient.delete(`/projects/${id}`),
  addMember: (id, data) => apiClient.post(`/projects/${id}/members`, data),
  removeMember: (id, userId) => apiClient.delete(`/projects/${id}/members/${userId}`),
  assignManager: (id, managerId) => apiClient.patch(`/projects/${id}/manager`, { managerId }),
  getTasks: (projectId, params) => apiClient.get(`/projects/${projectId}/tasks`, { params }),
};

export const taskApi = {
  list: (params) => apiClient.get('/tasks', { params }),
  create: (data) => apiClient.post('/tasks', data),
  getById: (id) => apiClient.get(`/tasks/${id}`),
  update: (id, data) => apiClient.patch(`/tasks/${id}`, data),
  updateStatus: (id, status) => apiClient.patch(`/tasks/${id}/status`, { status }),
  assign: (id, assignedTo) => apiClient.patch(`/tasks/${id}/assign`, { assignedTo }),
  delete: (id) => apiClient.delete(`/tasks/${id}`),
  getActivity: (id) => apiClient.get(`/tasks/${id}/activity`),
};

export const commentApi = {
  list: (taskId, params) => apiClient.get(`/tasks/${taskId}/comments`, { params }),
  create: (taskId, content) => apiClient.post(`/tasks/${taskId}/comments`, { content }),
  update: (commentId, content) => apiClient.patch(`/comments/${commentId}`, { content }),
  delete: (commentId) => apiClient.delete(`/comments/${commentId}`),
};

export const attachmentApi = {
  list: (taskId) => apiClient.get(`/tasks/${taskId}/attachments`),
  upload: (taskId, files) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    return apiClient.post(`/tasks/${taskId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (attachmentId) => apiClient.delete(`/attachments/${attachmentId}`),
};

export const notificationApi = {
  list: (params) => apiClient.get('/notifications', { params }),
  unreadCount: () => apiClient.get('/notifications/unread-count'),
  markAsRead: (id) => apiClient.patch(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.patch('/notifications/read-all'),
  delete: (id) => apiClient.delete(`/notifications/${id}`),
};

export const analyticsApi = {
  getOrgDashboard: () => apiClient.get('/analytics/organization'),
  getManagerDashboard: () => apiClient.get('/analytics/manager'),
  getMyDashboard: () => apiClient.get('/analytics/my-dashboard'),
  getProjectAnalytics: (projectId) => apiClient.get(`/analytics/projects/${projectId}`),
};
