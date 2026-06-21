import { api } from './client';

/**
 * List all goals for the active workspace.
 * @returns {Promise<{ items: Array, total: number, page: number, page_size: number }>}
 */
export function listGoals() {
  return api.get('/api/goals');
}

/**
 * Create a new goal.
 * @param {{ metric: string, target: number, deadline: string }} data
 * @returns {Promise<object>}
 */
export function createGoal(data) {
  return api.post('/api/goals', data);
}

/**
 * Update an existing goal.
 * @param {number} id - Goal ID
 * @param {{ metric?: string, target?: number, deadline?: string }} data
 * @returns {Promise<object>}
 */
export function updateGoal(id, data) {
  return api.put(`/api/goals/${id}`, data);
}

/**
 * Delete a goal.
 * @param {number} id - Goal ID
 * @returns {Promise<{ detail: string }>}
 */
export function deleteGoal(id) {
  return api.delete(`/api/goals/${id}`);
}
