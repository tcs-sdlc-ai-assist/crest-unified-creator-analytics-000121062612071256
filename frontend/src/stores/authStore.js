import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Auth store — manages user session and JWT token.
 * Persisted to localStorage under key 'auth-storage'.
 */
const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      /**
       * Whether the user is currently authenticated.
       * @returns {boolean}
       */
      get isAuthenticated() {
        return !!get().token;
      },

      /**
       * Set auth state after login.
       * @param {{ user: object, token: string }} auth
       */
      setAuth: ({ user, token }) => {
        localStorage.setItem('authToken', token);
        set({ user, token });
      },

      /**
       * Clear auth state on logout.
       */
      clearAuth: () => {
        localStorage.removeItem('authToken');
        set({ user: null, token: null });
      },

      /**
       * Update user data without changing the token.
       * @param {object} user
       */
      setUser: (user) => {
        set({ user });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          localStorage.setItem('authToken', state.token);
        }
      },
    }
  )
);

export default useAuthStore;
