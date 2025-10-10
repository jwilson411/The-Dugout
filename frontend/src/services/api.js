import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor for logging (development)
apiClient.interceptors.request.use(
  (config) => {
    if (import.meta.env.DEV) {
      console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(`[API Error] ${error.response.status}:`, error.response.data);
    } else if (error.request) {
      console.error('[API Error] No response received:', error.message);
    } else {
      console.error('[API Error]:', error.message);
    }
    return Promise.reject(error);
  }
);

// Player API endpoints
export const fetchPlayers = async (sortBy = 'hits', order = 'desc') => {
  const response = await apiClient.get('/players', {
    params: { sortBy, order }
  });
  return response.data;
};

export const fetchPlayerById = async (id) => {
  const response = await apiClient.get(`/players/${id}`);
  return response.data;
};

export const fetchPlayerDescription = async (id) => {
  const response = await apiClient.get(`/players/${id}/description`);
  return response.data;
};

export const updatePlayer = async (id, data) => {
  const response = await apiClient.patch(`/players/${id}`, data);
  return response.data;
};

export default apiClient;

