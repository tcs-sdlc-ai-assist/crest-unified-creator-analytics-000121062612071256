import { useQuery } from '@tanstack/react-query';
import { getTopContent } from '../api/content';

/**
 * Query hook for top-performing content.
 * @param {{ startDate?: string, endDate?: string, platform?: string, page?: number, pageSize?: number }} params
 * @param {object} [options] - Additional react-query options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useTopContent(params = {}, options = {}) {
  return useQuery({
    queryKey: ['topContent', params],
    queryFn: () => getTopContent(params),
    ...options,
  });
}
