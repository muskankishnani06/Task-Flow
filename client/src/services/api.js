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

const SERVER_UNAVAILABLE_MESSAGE =
  'Unable to reach the TaskFlow API. Make sure the backend is running, then try again.';

const HTML_RESPONSE_MESSAGE =
  'The TaskFlow API is not reachable at the configured URL. The server returned a web page instead of API data. Check VITE_API_URL and make sure the backend is deployed and running.';

// A static host with an SPA fallback can answer a missing API route with
// index.html and HTTP 200. Treat that as a configuration error instead of
// letting the HTML reach auth code that expects a JSON envelope.
const isHtmlResponse = (response) => {
  const contentType = String(response?.headers?.['content-type'] || '');
  const data = response?.data;

  return (
    contentType.includes('text/html') ||
    (typeof data === 'string' && /^\s*<(!doctype|html)/i.test(data))
  );
};

// If a private request returns 401 (for example, the session expired), notify
// AuthContext so it can clear the user and let ProtectedRoute redirect to login.
api.interceptors.response.use(
  (response) => {
    if (isHtmlResponse(response)) {
      return Promise.reject(new Error(HTML_RESPONSE_MESSAGE));
    }

    return response;
  },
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
      const isObject =
        data && typeof data === 'object' && !Array.isArray(data);
      const serverMessage =
        isObject && typeof data.message === 'string' ? data.message.trim() : '';

      // When the API process is down or misconfigured, the dev proxy (or a
      // gateway in production) can return an empty 5xx response. Without this
      // check the real problem is hidden behind a generic message.
      const fallbackMessage =
        response.status >= 500
          ? SERVER_UNAVAILABLE_MESSAGE
          : 'Something went wrong. Please try again.';

      return {
        status: response.status,
        message: serverMessage || fallbackMessage,
        errors: isObject && Array.isArray(data.errors) ? data.errors : [],
      };
    }

    return {
      status: 0,
      message: SERVER_UNAVAILABLE_MESSAGE,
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
