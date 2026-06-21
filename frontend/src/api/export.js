import { apiClient } from './client';

/**
 * Export dashboard data as PDF or CSV.
 * Returns the raw Response so the caller can handle the blob download.
 * @param {{ format: string, startDate?: string, endDate?: string }} params
 * @returns {Promise<Response>}
 */
export async function getExport(params = {}) {
  const searchParams = new URLSearchParams();

  searchParams.set('format', params.format);

  if (params.startDate) {
    searchParams.set('start_date', params.startDate);
  }
  if (params.endDate) {
    searchParams.set('end_date', params.endDate);
  }

  const query = searchParams.toString();
  const response = await apiClient(`/api/export?${query}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return response;
}
