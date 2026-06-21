import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listConnections, createConnection, deleteConnection, triggerSync } from '../api/connections';

/**
 * Query hook for listing connections.
 * @param {object} [options] - Additional react-query options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useConnections(options = {}) {
  return useQuery({
    queryKey: ['connections'],
    queryFn: listConnections,
    ...options,
  });
}

/**
 * Mutation hook for creating a connection.
 * Invalidates the connections query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useCreateConnection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createConnection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });
}

/**
 * Mutation hook for deleting a connection.
 * Invalidates the connections query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDeleteConnection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteConnection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });
}

/**
 * Mutation hook for triggering a sync on a connection.
 * Invalidates the connections query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useTriggerSync() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: triggerSync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });
}
