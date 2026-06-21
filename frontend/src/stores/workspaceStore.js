import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Workspace store — manages current workspace and workspace list.
 * Persists currentWorkspace to localStorage.
 */
const useWorkspaceStore = create(
  persist(
    (set) => ({
      currentWorkspace: null,
      workspaces: [],

      /**
       * Set the active workspace and persist its ID.
       * @param {object} ws
       */
      setCurrentWorkspace: (ws) => {
        if (ws && ws.workspace_id) {
          localStorage.setItem('workspaceId', String(ws.workspace_id));
        }
        set({ currentWorkspace: ws });
      },

      /**
       * Set the full list of workspaces.
       * @param {Array} list
       */
      setWorkspaces: (list) => {
        set({ workspaces: list });
      },

      /**
       * Clear workspace state.
       */
      clearWorkspace: () => {
        localStorage.removeItem('workspaceId');
        set({ currentWorkspace: null, workspaces: [] });
      },
    }),
    {
      name: 'workspace-storage',
      partialize: (state) => ({
        currentWorkspace: state.currentWorkspace,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.currentWorkspace?.workspace_id) {
          localStorage.setItem('workspaceId', String(state.currentWorkspace.workspace_id));
        }
      },
    }
  )
);

export default useWorkspaceStore;
