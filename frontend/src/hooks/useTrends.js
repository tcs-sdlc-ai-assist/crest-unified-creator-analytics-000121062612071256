import { useQuery } from '@tanstack/react-query';
import { getPlatformTrends } from '../api/trends';

/**
 * Query hook for per-platform trend data.
 * @param {number} connectionId
 * @param {{ startDate?: string, endDate?: string }} params
 * @param {object} [options] - Additional react-query options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useTrends(connectionId, params = {}, options = {}) {
  const { startDate, endDate } = params;

  return useQuery({
    queryKey: ['trends', connectionId, startDate, endDate],
    queryFn: () => getPlatformTrends(connectionId, { startDate, endDate }),
    enabled: !!connectionId,
    ...options,
  });
}
