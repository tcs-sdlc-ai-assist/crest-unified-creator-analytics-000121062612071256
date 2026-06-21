import { api } from './client';

/**
 * Opt in to daily digest emails.
 * Uses the authenticated user's email on the backend.
 * @returns {Promise<{ status: string, email: string }>}
 */
export function optIn() {
  return api.post('/api/digest/opt-in');
}

/**
 * Opt out of daily digest emails.
 * Uses the authenticated user's email on the backend.
 * @returns {Promise<{ status: string, email: string }>}
 */
export function optOut() {
  return api.post('/api/digest/opt-out');
}
