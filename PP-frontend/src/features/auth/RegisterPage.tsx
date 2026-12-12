import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '@/api/client';
import { useApp } from '@/app/AppProviders';
import { FormField } from '@/components/forms/FormField';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { registerSchema, type RegisterFormValues } from '@/schemas/authSchemas';
import { authService } from '@/services/authService';

export function RegisterPage() {
  useDocumentTitle('Create Account');
  const { setSessionUser, pushToast } = useApp();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const created = await authService.register(values);
      setSessionUser(created);
      pushToast('Account created. Let’s select your PathPilot mode.', 'success');
      navigate('/onboarding', { replace: true });
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Registration failed. Please try again.',
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-cream-100 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo to="/" />
          <h1 className="mt-5 text-3xl font-semibold text-charcoal-900">Create your account</h1>
          <p className="mt-1 text-sm text-charcoal-600">
            Start with one profile and customize your mode for your current career stage.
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
            <FormField label="Full name" htmlFor="reg-name" error={errors.fullName?.message} required>
              <Input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="e.g., Priya Sharma"
                {...register('fullName')}
              />
            </FormField>

            <FormField label="Email address" htmlFor="reg-email" error={errors.email?.message} required>
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.in"
                {...register('email')}
              />
            </FormField>

            <FormField
              label="Password"
              htmlFor="reg-password"
              error={errors.password?.message}
              hint="At least 8 characters with 1 uppercase letter and 1 number."
              required
            >
              <Input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                placeholder="Create a strong password"
                {...register('password')}
              />
            </FormField>

            <FormField
              label="Confirm password"
              htmlFor="reg-confirm"
              error={errors.confirmPassword?.message}
              required
            >
              <Input
                id="reg-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter password"
                {...register('confirmPassword')}
              />
            </FormField>

            <div className="space-y-1">
              <label className="flex items-start gap-2 text-xs text-charcoal-700">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-cream-300 accent-plum-800"
                  {...register('acceptTerms')}
                />
                <span>
                  I understand PathPilot only stores minimal career preferences and clearly labels
                  demonstration data.
                </span>
              </label>
              {errors.acceptTerms && (
                <p role="alert" className="text-xs font-medium text-orange-700">
                  {errors.acceptTerms.message}
                </p>
              )}
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
              Create Account & Continue
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-charcoal-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-plum-800 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
