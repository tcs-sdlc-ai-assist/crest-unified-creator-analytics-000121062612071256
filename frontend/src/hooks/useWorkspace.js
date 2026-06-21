import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getWorkspace, createWorkspace, addMember, updateMember, removeMember } from '../api/workspaces';
import useWorkspaceStore from '../stores/workspaceStore';

/**
 * Query hook for fetching a workspace by ID.
 * @param {number} id - Workspace ID
 * @param {object} [options] - Additional react-query options
 * @returns {import('@tanstack/react-query').UseQueryResult}
 */
export function useWorkspace(id, options = {}) {
  return useQuery({
    queryKey: ['workspace', id],
    queryFn: () => getWorkspace(id),
    enabled: !!id,
    ...options,
  });
}

/**
 * Mutation hook for creating a workspace.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useCreateWorkspace() {
  const setWorkspaces = useWorkspaceStore((s) => s.setWorkspaces);
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const setCurrentWorkspace = useWorkspaceStore((s) => s.setCurrentWorkspace);

  return useMutation({
    mutationFn: createWorkspace,
    onSuccess: (data) => {
      const updated = [...workspaces, data];
      setWorkspaces(updated);
      setCurrentWorkspace(data);
    },
  });
}

/**
 * Mutation hook for adding a member to a workspace.
 * Invalidates the workspace query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useAddMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, data }) => addMember(workspaceId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workspace', variables.workspaceId] });
    },
  });
}

/**
 * Mutation hook for updating a member's role.
 * Invalidates the workspace query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useUpdateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, memberId, data }) => updateMember(workspaceId, memberId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workspace', variables.workspaceId] });
    },
  });
}

/**
 * Mutation hook for removing a member from a workspace.
 * Invalidates the workspace query on success.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useRemoveMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, memberId }) => removeMember(workspaceId, memberId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workspace', variables.workspaceId] });
    },
  });
}
