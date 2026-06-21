import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import AppLayout from '../components/layout/AppLayout';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import PlatformTrendsPage from '../pages/PlatformTrendsPage';
import TopContentPage from '../pages/TopContentPage';
import GoalsPage from '../pages/GoalsPage';
import ConnectionsPage from '../pages/ConnectionsPage';
import WorkspacePage from '../pages/WorkspacePage';
import SettingsPage from '../pages/SettingsPage';
import ExportPage from '../pages/ExportPage';

/**
 * Guard component that redirects unauthenticated users to /login.
 * Renders child routes via <Outlet /> when the user has a valid token.
 */
function ProtectedRoute() {
  const token = useAuthStore((state) => state.token);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

const router = createBrowserRouter([
  /* ── Public routes (no auth required) ── */
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },

  /* ── Protected routes (auth required) ── */
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            index: true,
            path: '/',
            element: <Navigate to="/dashboard" replace />,
          },
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
          {
            path: '/trends',
            element: <PlatformTrendsPage />,
          },
          {
            path: '/content',
            element: <TopContentPage />,
          },
          {
            path: '/goals',
            element: <GoalsPage />,
          },
          {
            path: '/connections',
            element: <ConnectionsPage />,
          },
          {
            path: '/workspace',
            element: <WorkspacePage />,
          },
          {
            path: '/settings',
            element: <SettingsPage />,
          },
          {
            path: '/export',
            element: <ExportPage />,
          },
        ],
      },
    ],
  },

  /* ── Catch-all redirect ── */
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);

export default router;
