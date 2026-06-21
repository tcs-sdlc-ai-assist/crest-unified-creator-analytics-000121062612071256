import { useMutation } from '@tanstack/react-query';
import { login, register, logout } from '../api/auth';
import useAuthStore from '../stores/authStore';
import useWorkspaceStore from '../stores/workspaceStore';

/**
 * Login mutation hook.
 * On success, stores auth data and sets workspaces.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const setWorkspaces = useWorkspaceStore((s) => s.setWorkspaces);
  const setCurrentWorkspace = useWorkspaceStore((s) => s.setCurrentWorkspace);

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth({
        user: {
          user_id: data.user_id,
          email: data.email,
          display_name: data.display_name,
        },
        token: data.token,
      });
      if (data.workspaces && data.workspaces.length > 0) {
        setWorkspaces(data.workspaces);
        setCurrentWorkspace(data.workspaces[0]);
      }
    },
  });
}

/**
 * Register mutation hook.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useRegister() {
  return useMutation({
    mutationFn: register,
  });
}

/**
 * Logout mutation hook.
 * On success, clears auth and workspace state.
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const clearWorkspace = useWorkspaceStore((s) => s.clearWorkspace);

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearAuth();
      clearWorkspace();
    },
  });
}
