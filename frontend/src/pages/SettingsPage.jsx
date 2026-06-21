import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import useUiStore from '../stores/uiStore';
import { useLogout } from '../hooks/useAuth';
import { useDigestOptIn, useDigestOptOut } from '../hooks/useDigest';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Switch from '../components/ui/Switch';
import Alert from '../components/ui/Alert';

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const navigate = useNavigate();

  const logoutMutation = useLogout();
  const digestOptInMutation = useDigestOptIn();
  const digestOptOutMutation = useDigestOptOut();

  const [digestEnabled, setDigestEnabled] = useState(false);
  const [digestMessage, setDigestMessage] = useState(null);

  const isDark = theme === 'dark';

  // Sync theme class on documentElement
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  const handleThemeToggle = useCallback(
    (checked) => {
      const newTheme = checked ? 'dark' : 'light';
      setTheme(newTheme);
    },
    [setTheme]
  );

  const handleDigestToggle = useCallback(
    async (checked) => {
      setDigestMessage(null);
      try {
        if (checked) {
          await digestOptInMutation.mutateAsync();
          setDigestEnabled(true);
          setDigestMessage({ type: 'success', text: 'You are now subscribed to daily digest emails.' });
        } else {
          await digestOptOutMutation.mutateAsync();
          setDigestEnabled(false);
          setDigestMessage({ type: 'success', text: 'You have been unsubscribed from digest emails.' });
        }
      } catch (err) {
        setDigestMessage({
          type: 'error',
          text: err?.message || 'Failed to update digest preference. Please try again.',
        });
      }
    },
    [digestOptInMutation, digestOptOutMutation]
  );

  const handleLogout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
      navigate('/login');
    } catch {
      // onSettled in the hook already clears state; navigate anyway
      navigate('/login');
    }
  }, [logoutMutation, navigate]);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-foreground-muted mt-1">
          Manage your account preferences and notifications.
        </p>
      </div>

      {/* Profile Section */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-secondary-500 flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-foreground">Profile</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-foreground-muted mb-1">Display Name</label>
            <p className="text-sm text-foreground bg-surface-raised/60 border border-border rounded-xl px-3 py-2">
              {user?.display_name || '—'}
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground-muted mb-1">Email</label>
            <p className="text-sm text-foreground bg-surface-raised/60 border border-border rounded-xl px-3 py-2">
              {user?.email || '—'}
            </p>
          </div>
        </div>
      </Card>

      {/* Appearance Section */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600/10 to-secondary-500/10 flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-primary-500"
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-foreground">Appearance</h2>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Dark Mode</p>
            <p className="text-xs text-foreground-muted mt-0.5">
              Toggle between dark and light themes.
            </p>
          </div>
          <Switch
            checked={isDark}
            onCheckedChange={handleThemeToggle}
            label="Dark mode"
          />
        </div>
      </Card>

      {/* Notifications Section */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600/10 to-secondary-500/10 flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-primary-500"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-foreground">Notifications</h2>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Daily Digest Email</p>
            <p className="text-xs text-foreground-muted mt-0.5">
              Receive a daily summary of your content performance.
            </p>
          </div>
          <Switch
            checked={digestEnabled}
            onCheckedChange={handleDigestToggle}
            label="Daily digest"
            disabled={digestOptInMutation.isPending || digestOptOutMutation.isPending}
          />
        </div>

        {digestMessage && (
          <Alert variant={digestMessage.type} dismissible onDismiss={() => setDigestMessage(null)}>
            {digestMessage.text}
          </Alert>
        )}
      </Card>

      {/* Danger Zone */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-error"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-foreground">Account</h2>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Sign Out</p>
            <p className="text-xs text-foreground-muted mt-0.5">
              Log out of your account on this device.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleLogout}
            loading={logoutMutation.isPending}
            disabled={logoutMutation.isPending}
          >
            Logout
          </Button>
        </div>
      </Card>
    </div>
  );
}
