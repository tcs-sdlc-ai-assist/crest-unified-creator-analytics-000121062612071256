import { api } from './client';

/**
 * List all connections for the active workspace.
 * @returns {Promise<{ items: Array, total: number, page: number, page_size: number }>}
 */
export function listConnections() {
  return api.get('/api/connections');
}

/**
 * Connect a new platform account via OAuth.
 * @param {{ platform: string, oauth_code: string }} data
 * @returns {Promise<object>}
 */
export function createConnection(data) {
  return api.post('/api/connections', data);
}

/**
 * Disconnect a platform account.
 * @param {number} id - Connection ID
 * @returns {Promise<{ detail: string }>}
 */
export function deleteConnection(id) {
  return api.delete(`/api/connections/${id}`);
}

/**
 * Trigger a manual sync for a specific connection.
 * @param {number} id - Connection ID
 * @returns {Promise<{ detail: string, connection_id: number }>}
 */
export function triggerSync(id) {
  return api.post(`/api/connections/${id}/sync`);
}
