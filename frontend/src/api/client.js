const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Base fetch wrapper for all API calls.
 * Prepends BASE_URL, attaches auth token and workspace header,
 * handles 401 by clearing token and redirecting to /login.
 * @param {string} path - API path (e.g. '/api/auth/login')
 * @param {RequestInit & { body?: unknown }} options - fetch options
 * @returns {Promise<any>} parsed JSON response
 */
export async function apiClient(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = localStorage.getItem('authToken');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const workspaceId = localStorage.getItem('workspaceId');
  if (workspaceId) {
    headers['X-Workspace-Id'] = workspaceId;
  }

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${BASE_URL}${path}`, config);

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = { detail: response.statusText };
    }

    const error = new Error(errorData.detail || 'Request failed');
    error.status = response.status;
    error.data = errorData;
    throw error;
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }

  return response;
}

/**
 * Convenience API methods.
 */
export const api = {
  /**
   * @param {string} path
   * @returns {Promise<any>}
   */
  get(path) {
    return apiClient(path, { method: 'GET' });
  },

  /**
   * @param {string} path
   * @param {object} body
   * @returns {Promise<any>}
   */
  post(path, body) {
    return apiClient(path, { method: 'POST', body });
  },

  /**
   * @param {string} path
   * @param {object} body
   * @returns {Promise<any>}
   */
  put(path, body) {
    return apiClient(path, { method: 'PUT', body });
  },

  /**
   * @param {string} path
   * @returns {Promise<any>}
   */
  delete(path) {
    return apiClient(path, { method: 'DELETE' });
  },

  /**
   * @param {string} path
   * @param {object} body
   * @returns {Promise<any>}
   */
  patch(path, body) {
    return apiClient(path, { method: 'PATCH', body });
  },
};
