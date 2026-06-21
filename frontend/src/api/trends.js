import { api } from './client';

/**
 * Get per-platform trend data for charting.
 * @param {number} connectionId - Connection ID
 * @param {{ startDate?: string, endDate?: string }} params
 * @returns {Promise<object>}
 */
export function getPlatformTrends(connectionId, params = {}) {
  const searchParams = new URLSearchParams();

  if (params.startDate) {
    searchParams.set('start_date', params.startDate);
  }
  if (params.endDate) {
    searchParams.set('end_date', params.endDate);
  }

  const query = searchParams.toString();
  return api.get(`/api/platforms/${connectionId}/trends${query ? `?${query}` : ''}`);
}
