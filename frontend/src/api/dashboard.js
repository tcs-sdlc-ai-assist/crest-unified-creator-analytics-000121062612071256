import { api } from './client';

/**
 * Get unified dashboard with KPIs, audience totals, and period deltas.
 * @param {{ startDate?: string, endDate?: string }} params
 * @returns {Promise<object>}
 */
export function getDashboard(params = {}) {
  const searchParams = new URLSearchParams();

  if (params.startDate) {
    searchParams.set('start_date', params.startDate);
  }
  if (params.endDate) {
    searchParams.set('end_date', params.endDate);
  }

  const query = searchParams.toString();
  return api.get(`/api/dashboard${query ? `?${query}` : ''}`);
}
