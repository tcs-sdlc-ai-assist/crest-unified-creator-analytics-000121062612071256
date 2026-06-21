import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { useLogin } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import FormField from '../components/ui/FormField';
import Alert from '../components/ui/Alert';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = useAuthStore((s) => s.token);
  const loginMutation = useLogin();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showRegistered, setShowRegistered] = useState(
    searchParams.get('registered') === 'true'
  );

  /* Redirect if already authenticated */
  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function validate() {
    const next = {};
    if (!form.email.trim()) {
      next.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Enter a valid email address';
    }
    if (!form.password) {
      next.password = 'Password is required';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setShowRegistered(false);
    if (!validate()) return;

    loginMutation.mutate(
      { email: form.email.trim(), password: form.password },
      {
        onSuccess: () => {
          navigate('/dashboard', { replace: true });
        },
      }
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900/20 via-background to-background px-4 py-12">
      {/* Decorative glow orbs */}
      <div
        className="pointer-events-none fixed top-1/4 left-1/3 h-72 w-72 rounded-full bg-primary-600/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-1/4 right-1/3 h-56 w-56 rounded-full bg-secondary-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        {/* Glassmorphism card */}
        <div className="rounded-2xl border border-border bg-surface/80 backdrop-blur-xl shadow-2xl p-8 sm:p-10">
          {/* Logo / Brand */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold font-display">
              <span className="bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
                Crest
              </span>
            </h1>
            <p className="mt-2 text-sm text-foreground-muted">
              Sign in to your dashboard
            </p>
          </div>

          {/* Success alert after registration */}
          {showRegistered && (
            <div className="mb-6">
              <Alert
                variant="success"
                title="Account created"
                dismissible
                onDismiss={() => setShowRegistered(false)}
              >
                Registration successful! Sign in with your new credentials.
              </Alert>
            </div>
          )}

          {/* API error */}
          {loginMutation.isError && (
            <div className="mb-6">
              <Alert variant="error" title="Login failed">
                {loginMutation.error?.message ||
                  'Invalid email or password. Please try again.'}
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              required
              placeholder="you@example.com"
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              required
              placeholder="••••••••"
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loginMutation.isPending}
              disabled={loginMutation.isPending}
              className="w-full"
            >
              {loginMutation.isPending ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 rounded-xl border border-info/20 bg-info/5 px-4 py-3">
            <p className="text-xs text-info font-medium mb-1">Demo credentials</p>
            <p className="text-xs text-foreground-muted font-mono">
              demo@crest.com / Demo123!
            </p>
          </div>

          {/* Register link */}
          <p className="mt-6 text-center text-sm text-foreground-muted">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-primary-400 hover:text-primary-300 transition-colors duration-200"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
