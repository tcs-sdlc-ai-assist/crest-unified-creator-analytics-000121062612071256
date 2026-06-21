import { api } from './client';

/**
 * Register a new user account.
 * @param {{ email: string, password: string, display_name: string }} data
 * @returns {Promise<{ user_id: number, email: string, display_name: string }>}
 */
export function register(data) {
  return api.post('/api/auth/register', data);
}

/**
 * Login and receive a JWT token.
 * @param {{ email: string, password: string }} data
 * @returns {Promise<{ token: string, user_id: number, email: string, display_name: string, workspaces: Array }>}
 */
export function login(data) {
  return api.post('/api/auth/login', data);
}

/**
 * Logout the current user.
 * @returns {Promise<{ detail: string }>}
 */
export function logout() {
  return api.post('/api/auth/logout');
}
