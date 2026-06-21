import { create } from 'zustand';

/**
 * UI store — manages sidebar state, theme, and date range filter.
 */
const useUiStore = create((set) => ({
  sidebarCollapsed: false,
  theme: 'dark',
  dateRange: {
    startDate: null,
    endDate: null,
  },

  /**
   * Toggle sidebar collapsed state.
   */
  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
  },

  /**
   * Set the UI theme.
   * @param {string} theme
   */
  setTheme: (theme) => {
    set({ theme });
  },

  /**
   * Set the date range filter.
   * @param {{ startDate: string | null, endDate: string | null }} dateRange
   */
  setDateRange: (dateRange) => {
    set({ dateRange });
  },
}));

export default useUiStore;
