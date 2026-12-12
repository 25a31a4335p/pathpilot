import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoadingSession } = useApp();
  const location = useLocation();

  if (isLoadingSession) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <LoadingSkeleton rows={3} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-100 p-6">
        <Card padding="lg" className="max-w-md text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold text-charcoal-900">
            Administrative Access Required
          </h1>
          <p className="mt-2 text-sm text-charcoal-600">
            Your current account does not have administrative permissions. User mode selection does
            not grant admin privileges — backend authorization controls all administrative APIs.
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <Link to="/app/dashboard">
              <Button variant="primary" size="sm">
                Return to User Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
