import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ApiError } from '@/api/client';
import { FormField } from '@/components/forms/FormField';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/authSchemas';
import { authService } from '@/services/authService';

export function ResetPasswordPage() {
  useDocumentTitle('Set New Password');
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    try {
      const res = await authService.resetPassword(values.resetToken, values.newPassword);
      setSuccessMessage(res.message);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-cream-100 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo to="/" />
          <h1 className="mt-5 text-3xl font-semibold text-charcoal-900">Set new password</h1>
        </div>

        <Card padding="lg">
          {successMessage ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="text-sm text-charcoal-800">{successMessage}</p>
              <Link to="/login" className="block">
                <Button variant="primary" className="w-full">
                  Sign In Now
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl border border-orange-600/30 bg-orange-100 px-3.5 py-2 text-xs font-medium text-orange-700"
                >
                  {serverError}
                </div>
              )}

              <FormField
                label="Verification code"
                htmlFor="rp-token"
                error={errors.resetToken?.message}
                hint="Enter the 6+ character code from your reset email (any 6+ char code works in demo)."
                required
              >
                <Input id="rp-token" type="text" placeholder="e.g. 482910" {...register('resetToken')} />
              </FormField>

              <FormField
                label="New password"
                htmlFor="rp-pass"
                error={errors.newPassword?.message}
                required
              >
                <Input id="rp-pass" type="password" {...register('newPassword')} />
              </FormField>

              <FormField
                label="Confirm new password"
                htmlFor="rp-confirm"
                error={errors.confirmPassword?.message}
                required
              >
                <Input id="rp-confirm" type="password" {...register('confirmPassword')} />
              </FormField>

              <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
                Update Password
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
