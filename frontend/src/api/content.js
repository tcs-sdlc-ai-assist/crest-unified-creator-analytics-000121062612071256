import { api } from './client';

/**
 * Get top-performing content across all platforms (or filtered).
 * @param {{ startDate?: string, endDate?: string, platform?: string, page?: number, pageSize?: number }} params
 * @returns {Promise<{ items: Array, total: number, page: number, page_size: number }>}
 */
export function getTopContent(params = {}) {
  const searchParams = new URLSearchParams();

  if (params.startDate) {
    searchParams.set('start_date', params.startDate);
  }
  if (params.endDate) {
    searchParams.set('end_date', params.endDate);
  }
  if (params.platform) {
    searchParams.set('platform', params.platform);
  }
  if (params.page) {
    searchParams.set('page', String(params.page));
  }
  if (params.pageSize) {
    searchParams.set('page_size', String(params.pageSize));
  }

  const query = searchParams.toString();
  return api.get(`/api/content/top${query ? `?${query}` : ''}`);
}
