import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { FormField } from '@/components/forms/FormField';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/schemas/authSchemas';
import { authService } from '@/services/authService';

export function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    const res = await authService.requestPasswordReset(values.email);
    setSubmittedMessage(res.message);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-cream-100 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo to="/" />
          <h1 className="mt-5 text-3xl font-semibold text-charcoal-900">Reset your password</h1>
          <p className="mt-1 text-sm text-charcoal-600">
            Enter your account email to receive reset verification instructions.
          </p>
        </div>

        <Card padding="lg">
          {submittedMessage ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="text-sm text-charcoal-800">{submittedMessage}</p>
              <Link to="/reset-password" className="block">
                <Button variant="primary" className="w-full">
                  Enter Reset Code
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <FormField label="Email address" htmlFor="fp-email" error={errors.email?.message} required>
                <Input id="fp-email" type="email" placeholder="name@example.in" {...register('email')} />
              </FormField>
              <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
                Send Reset Instructions
              </Button>
            </form>
          )}
        </Card>

        <p className="text-center text-sm text-charcoal-600">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-plum-800 hover:underline">
            Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
