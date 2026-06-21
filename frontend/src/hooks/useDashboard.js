import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../api/dashboard';

/**
 * Query hook for the unified dashboard data.
 * @param {{ startDate?: string, endDate?: string }} params
 * @param {object} [options] - Additional react-query options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useDashboard(params = {}, options = {}) {
  const { startDate, endDate } = params;

  return useQuery({
    queryKey: ['dashboard', startDate, endDate],
    queryFn: () => getDashboard({ startDate, endDate }),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}
