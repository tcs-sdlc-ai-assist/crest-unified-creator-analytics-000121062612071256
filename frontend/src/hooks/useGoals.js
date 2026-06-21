import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listGoals, createGoal, updateGoal, deleteGoal } from '../api/goals';

/**
 * Query hook for listing goals.
 * @param {object} [options] - Additional react-query options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useGoals(options = {}) {
  return useQuery({
    queryKey: ['goals'],
    queryFn: listGoals,
    ...options,
  });
}

/**
 * Mutation hook for creating a goal.
 * Invalidates the goals query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}

/**
 * Mutation hook for updating a goal.
 * Invalidates the goals query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateGoal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}

/**
 * Mutation hook for deleting a goal.
 * Invalidates the goals query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}
