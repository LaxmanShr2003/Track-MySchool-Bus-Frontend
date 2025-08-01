import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (optional): Add auth token, logging, etc.
// apiClient.interceptors.request.use(
//   config => {
//     // Example: Add auth token
//     // const token = localStorage.getItem('token');
//     // if (token) config.headers['Authorization'] = `Bearer ${token}`;
//     return config;
//   },
//   error => Promise.reject(error)
// );

// Response interceptor: Centralized error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    // Network error
    if (!error.response) {
      return Promise.reject({
        type: 'network',
        message: 'Network error. Please check your connection.',
        originalError: error,
      });
    }
    // API error
    const { status, data } = error.response;
    let message = data?.message || data?.error || 'An error occurred.';
    // Optionally handle specific status codes (e.g., 401, 403)
    // if (status === 401) {
    //   // Handle unauthorized (e.g., redirect to login)
    // }
    return Promise.reject({
      type: 'api',
      status,
      message,
      data,
      originalError: error,
    });
  }
);

export default apiClient; 