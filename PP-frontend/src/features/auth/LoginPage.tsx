import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { API_CONFIG, ApiError } from '@/api/client';
import { useApp } from '@/app/AppProviders';
import { FormField } from '@/components/forms/FormField';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { loginSchema, type LoginFormValues } from '@/schemas/authSchemas';
import { authService } from '@/services/authService';

export function LoginPage() {
  useDocumentTitle('Sign In');
  const { setSessionUser, pushToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState<'user' | 'admin' | null>(null);

  const fromPath = (location.state as { from?: string } | null)?.from;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const profile = await authService.login(values);
      setSessionUser(profile);
      pushToast(`Welcome back, ${profile.fullName}`, 'success');
      if (!profile.onboardingCompleted) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(fromPath || '/app/dashboard', { replace: true });
      }
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Unable to sign in right now. Please try again.',
      );
    }
  };

  const handleDemoSignIn = async (kind: 'user' | 'admin') => {
    setServerError(null);
    setDemoLoading(kind);
    try {
      const profile = await authService.loginAsDemoUser(kind);
      setSessionUser(profile);
      pushToast(
        kind === 'admin'
          ? 'Signed into Demo Admin session (UI evaluation only)'
          : 'Signed into Demo Citizen/User session',
        'success',
      );
      navigate(kind === 'admin' ? '/admin' : fromPath || '/app/dashboard', { replace: true });
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-cream-100 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo to="/" />
          <h1 className="mt-5 text-3xl font-semibold text-charcoal-900">Sign in to PathPilot</h1>
          <p className="mt-1 text-sm text-charcoal-600">
            Access your personalized dashboard, saved opportunities, and eligibility insights.
          </p>
        </div>

        <Card padding="lg">
          {serverError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-orange-600/30 bg-orange-100 px-3.5 py-2.5 text-xs font-medium text-orange-700"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Email address" htmlFor="login-email" error={errors.email?.message} required>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.in"
                {...register('email')}
              />
            </FormField>

            <FormField label="Password" htmlFor="login-password" error={errors.password?.message} required>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Minimum 8 characters"
                {...register('password')}
              />
            </FormField>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-charcoal-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-cream-300 accent-plum-800"
                  {...register('rememberMe')}
                />
                Keep me signed in on this device
              </label>
              <Link to="/forgot-password" className="font-medium text-plum-800 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
              Sign In
            </Button>
          </form>

          {API_CONFIG.useMock && (
            <div className="mt-6 border-t border-cream-200 pt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                Demonstration Quick Access
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={demoLoading === 'user'}
                  onClick={() => void handleDemoSignIn('user')}
                >
                  <UserCheck className="h-3.5 w-3.5 text-teal-700" />
                  Demo User
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={demoLoading === 'admin'}
                  onClick={() => void handleDemoSignIn('admin')}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-plum-800" />
                  Demo Admin
                </Button>
              </div>
              <p className="mt-2 text-[11px] text-charcoal-500">
                Demo sessions use local browser persistence without exposing passwords or live tokens.
              </p>
            </div>
          )}
        </Card>

        <p className="text-center text-sm text-charcoal-600">
          New to PathPilot?{' '}
          <Link to="/register" className="font-semibold text-plum-800 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
