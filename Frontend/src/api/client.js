import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'workflowx_access_token',
  ORG_ID: 'workflowx_active_org_id',
};

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  setAccessToken: (token) => {
    if (token) localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    else localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  },
  getOrgId: () => localStorage.getItem(STORAGE_KEYS.ORG_ID),
  setOrgId: (orgId) => {
    if (orgId) localStorage.setItem(STORAGE_KEYS.ORG_ID, orgId);
    else localStorage.removeItem(STORAGE_KEYS.ORG_ID);
  },
  clearAll: () => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.ORG_ID);
  },
};

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Send HttpOnly refresh cookies automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token and active X-Organization-Id header
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const orgId = tokenStorage.getOrgId();
  if (orgId && !config.headers['X-Organization-Id']) {
    config.headers['X-Organization-Id'] = orgId;
  }

  return config;
});

// Single-flight refresh token rotation queue
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, newToken = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(newToken);
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = res.data?.data?.accessToken;
        if (!newToken) throw new Error('Refresh did not return an access token');

        tokenStorage.setAccessToken(newToken);
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        tokenStorage.clearAll();
        window.dispatchEvent(new CustomEvent('workflowx:unauthorized'));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Extract human-readable error message from API errors.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong') => {
  const data = error?.response?.data;
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    return typeof first === 'string' ? first : first.message || data.message || fallback;
  }
  return data?.message || error?.message || fallback;
};
