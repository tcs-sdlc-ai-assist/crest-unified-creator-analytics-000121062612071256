/**
 * Supported platform identifiers.
 */
export const PLATFORMS = ['youtube', 'tiktok', 'instagram', 'x', 'newsletter'];

/**
 * Color mapping for each platform (used in charts and badges).
 */
export const PLATFORM_COLORS = {
  youtube: '#FF0000',
  tiktok: '#00F2EA',
  instagram: '#E1306C',
  x: '#1DA1F2',
  newsletter: '#6366F1',
};

/**
 * Preset date ranges for the date picker.
 */
export const DATE_PRESETS = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 14 days', days: 14 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'Last 12 months', days: 365 },
];

/**
 * Workspace member roles.
 */
export const ROLES = {
  ADMIN: 'admin',
  MEMBER: 'member',
};

/**
 * API path constants.
 */
export const API_PATHS = {
  AUTH_REGISTER: '/api/auth/register',
  AUTH_LOGIN: '/api/auth/login',
  AUTH_LOGOUT: '/api/auth/logout',
  WORKSPACES: '/api/workspaces',
  CONNECTIONS: '/api/connections',
  DASHBOARD: '/api/dashboard',
  CONTENT_TOP: '/api/content/top',
  GOALS: '/api/goals',
  EXPORT: '/api/export',
  DIGEST_OPT_IN: '/api/digest/opt-in',
  DIGEST_OPT_OUT: '/api/digest/opt-out',
  HEALTH: '/api/health',
};
