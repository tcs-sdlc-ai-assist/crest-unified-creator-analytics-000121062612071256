import { api } from './client';

/**
 * Get workspace details including members.
 * @param {number} id - Workspace ID
 * @returns {Promise<object>}
 */
export function getWorkspace(id) {
  return api.get(`/api/workspaces/${id}`);
}

/**
 * Create a new workspace.
 * @param {{ name: string }} data
 * @returns {Promise<object>}
 */
export function createWorkspace(data) {
  return api.post('/api/workspaces', data);
}

/**
 * Add a member to a workspace.
 * @param {number} workspaceId
 * @param {{ email: string, role: string }} data
 * @returns {Promise<object>}
 */
export function addMember(workspaceId, data) {
  return api.post(`/api/workspaces/${workspaceId}/members`, data);
}

/**
 * Update a member's role.
 * @param {number} workspaceId
 * @param {number} memberId
 * @param {{ role: string }} data
 * @returns {Promise<object>}
 */
export function updateMember(workspaceId, memberId, data) {
  return api.patch(`/api/workspaces/${workspaceId}/members/${memberId}`, data);
}

/**
 * Remove a member from a workspace.
 * @param {number} workspaceId
 * @param {number} memberId
 * @returns {Promise<object>}
 */
export function removeMember(workspaceId, memberId) {
  return api.delete(`/api/workspaces/${workspaceId}/members/${memberId}`);
}
