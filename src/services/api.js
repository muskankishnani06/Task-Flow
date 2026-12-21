import axios from 'axios';

/**
 * One Axios instance for the whole app. `withCredentials` makes sure the
 * browser sends the httpOnly auth cookie with every API request.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// If a private request returns 401 (for example, the session expired), notify
// AuthContext so it can clear the user and let ProtectedRoute redirect to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthRequest = requestUrl.startsWith('/auth/');

    if (status === 401 && !isAuthRequest && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('taskflow:unauthorized'));
    }

    return Promise.reject(error);
  },
);

/**
 * Converts any error from Axios or normal JavaScript into a predictable shape:
 * { status, message, errors: [{ field, message }] }.
 */
export const getApiError = (error) => {
  if (axios.isAxiosError(error)) {
    const response = error.response;

    if (response) {
      const data = response.data;
      const isObject = data && typeof data === 'object';

      return {
        status: response.status,
        message:
          (isObject && data.message) || 'Something went wrong. Please try again.',
        errors: isObject && Array.isArray(data.errors) ? data.errors : [],
      };
    }

    return {
      status: 0,
      message:
        'Unable to reach the server. Make sure the backend is running, then try again.',
      errors: [],
    };
  }

  return {
    status: 0,
    message: error?.message || 'Something went wrong. Please try again.',
    errors: [],
  };
};

/**
 * Turns the API's `errors` array into `{ fieldName: message }` for forms.
 */
export const getFieldErrors = (error) => {
  const { errors } = getApiError(error);

  return errors.reduce((result, item) => {
    if (item?.field) {
      result[item.field] = item.message;
    }
    return result;
  }, {});
};

export default api;
