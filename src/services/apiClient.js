import axios from 'axios';
// import Swal from 'sweetalert2';

/**
 * Production-grade Axios client
 * Handles:
 * 1. Automatic base URL configuration
 * 2. Header management (Content-Type, Accept)
 * 3. Authentication (Automatic Bearer token injection)
 * 4. Error normalization
 */
const apiClient = axios.create({
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // timeout: 15000, // 15s timeout
});

// Request interceptor for API calls
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// // Response interceptor for API calls
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let message = 'An unexpected error occurred';
    let title = 'Connection Error';

    if (error.code === 'ECONNABORTED') {
      message = 'The request took too long. Please check your internet connection.';
      title = 'Request Timeout';
    } else if (error.response) {
      // Server responded with a status code outside the 2xx range
      message = error.response.data?.message || error.message || 'Server error occurred';
      title = `Error ${error.response.status}`;

      if (error.response.status === 401) {
        // Only redirect if it's NOT a public endpoint
        const isPublic = error.config?.url?.includes('/public/');
        
        if (!isPublic) {
          title = 'Session Expired';
          message = 'Please login again to continue.';
          // Clear session and redirect to landing/login
          sessionStorage.clear();
          window.location.href = '/ServiceProviderOnboarding/login';
        }
      }
    } else if (error.request) {
      // The request was made but no response was received
      message = 'No response from server. Please check if the backend is running.';
      title = 'Network Error';
    }

    // Show Global Error Alert only if not skipped
    // if (!error.config?.skipGlobalAlert) {
    //   Swal.fire({
    //     icon: 'error',
    //     title: title,
    //     text: message,
    //     confirmButtonColor: '#0f172a',
    //     timer: 5000,
    //     timerProgressBar: true
    //   });
    // }

    return Promise.reject({
      message,
      title,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

export default apiClient;
