import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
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

  return <>{children}</>;
}
