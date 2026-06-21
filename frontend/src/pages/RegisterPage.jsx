import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { useRegister } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import FormField from '../components/ui/FormField';
import Alert from '../components/ui/Alert';

export default function RegisterPage() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const registerMutation = useRegister();

  const [form, setForm] = useState({
    display_name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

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
    if (!form.display_name.trim()) {
      next.display_name = 'Display name is required';
    }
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
    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password';
    } else if (form.password && form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    registerMutation.mutate(
      {
        display_name: form.display_name.trim(),
        email: form.email.trim(),
        password: form.password,
      },
      {
        onSuccess: () => {
          navigate('/login?registered=true', { replace: true });
        },
      }
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900/20 via-background to-background px-4 py-12">
      {/* Decorative glow orbs */}
      <div
        className="pointer-events-none fixed top-1/4 right-1/4 h-72 w-72 rounded-full bg-primary-600/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-1/3 left-1/4 h-56 w-56 rounded-full bg-secondary-500/10 blur-3xl"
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
              Create your account
            </p>
          </div>

          {/* API error */}
          {registerMutation.isError && (
            <div className="mb-6">
              <Alert variant="error" title="Registration failed">
                {registerMutation.error?.message ||
                  'Could not create your account. Please try again.'}
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <FormField
              label="Display Name"
              name="display_name"
              type="text"
              value={form.display_name}
              onChange={handleChange}
              error={errors.display_name}
              required
              placeholder="Jane Doe"
            />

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

            <FormField
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              required
              placeholder="••••••••"
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={registerMutation.isPending}
              disabled={registerMutation.isPending}
              className="w-full"
            >
              {registerMutation.isPending ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          {/* Login link */}
          <p className="mt-6 text-center text-sm text-foreground-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-primary-400 hover:text-primary-300 transition-colors duration-200"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
