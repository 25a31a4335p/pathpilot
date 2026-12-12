import { lazy, Suspense } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AdminRoute } from './AdminRoute';
import { ProtectedRoute } from './ProtectedRoute';

const LandingPage = lazy(() =>
  import('@/features/landing/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('@/features/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('@/features/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('@/features/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const OnboardingPage = lazy(() =>
  import('@/features/onboarding/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const OpportunityExplorerPage = lazy(() =>
  import('@/features/opportunities/OpportunityExplorerPage').then((m) => ({
    default: m.OpportunityExplorerPage,
  })),
);
const OpportunityDetailPage = lazy(() =>
  import('@/features/opportunities/OpportunityDetailPage').then((m) => ({
    default: m.OpportunityDetailPage,
  })),
);
const CareerIntelligencePage = lazy(() =>
  import('@/features/career/CareerIntelligencePage').then((m) => ({
    default: m.CareerIntelligencePage,
  })),
);
const SchemesScholarshipsPage = lazy(() =>
  import('@/features/schemes/SchemesScholarshipsPage').then((m) => ({
    default: m.SchemesScholarshipsPage,
  })),
);
const LearningHubPage = lazy(() =>
  import('@/features/learning/LearningHubPage').then((m) => ({ default: m.LearningHubPage })),
);
const RolesExplorerPage = lazy(() =>
  import('@/features/taxonomy/RolesExplorerPage').then((m) => ({ default: m.RolesExplorerPage })),
);
const EmployersPage = lazy(() =>
  import('@/features/taxonomy/EmployersPage').then((m) => ({ default: m.EmployersPage })),
);
const ApplicationsPage = lazy(() =>
  import('@/features/applications/ApplicationsPage').then((m) => ({
    default: m.ApplicationsPage,
  })),
);
const ProfilePage = lazy(() =>
  import('@/features/profile/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const NotificationsPage = lazy(() =>
  import('@/features/notifications/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
);
const SettingsPage = lazy(() =>
  import('@/features/notifications/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

// Admin lazy routes
const AdminDashboardPage = lazy(() =>
  import('@/features/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminOpportunitiesPage = lazy(() =>
  import('@/features/admin/AdminOpportunitiesPage').then((m) => ({
    default: m.AdminOpportunitiesPage,
  })),
);
const AdminOrgsSourcesPage = lazy(() =>
  import('@/features/admin/AdminOrgsSourcesPage').then((m) => ({
    default: m.AdminOrgsSourcesPage,
  })),
);
const AdminVerificationQueuePage = lazy(() =>
  import('@/features/admin/AdminVerificationQueuePage').then((m) => ({
    default: m.AdminVerificationQueuePage,
  })),
);
const AdminReportsPage = lazy(() =>
  import('@/features/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage })),
);
const AdminUsersPage = lazy(() =>
  import('@/features/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })),
);
const AdminAuditPage = lazy(() =>
  import('@/features/admin/AdminAuditPage').then((m) => ({ default: m.AdminAuditPage })),
);

function PageFallback() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <LoadingSkeleton rows={3} />
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-100 p-6">
      <Card padding="lg" className="max-w-md text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orange-600">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-charcoal-900">
          This route does not exist
        </h1>
        <p className="mt-2 text-sm text-charcoal-600">
          Return to the PathPilot landing page or your personalized dashboard.
        </p>
        <div className="mt-5 flex justify-center gap-2.5">
          <Link to="/">
            <Button variant="outline" size="sm">
              Landing Page
            </Button>
          </Link>
          <Link to="/app/dashboard">
            <Button variant="primary" size="sm">
              Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public & Auth */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Onboarding */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* Authenticated User Workspace */}
        <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
        <Route
          path="/app/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/opportunities"
          element={
            <ProtectedRoute>
              <OpportunityExplorerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/opportunities/:id"
          element={
            <ProtectedRoute>
              <OpportunityDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/roles"
          element={
            <ProtectedRoute>
              <RolesExplorerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/roles/:slug"
          element={
            <ProtectedRoute>
              <RolesExplorerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/employers"
          element={
            <ProtectedRoute>
              <EmployersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/career"
          element={
            <ProtectedRoute>
              <CareerIntelligencePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/schemes"
          element={
            <ProtectedRoute>
              <SchemesScholarshipsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/learning"
          element={
            <ProtectedRoute>
              <LearningHubPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/applications"
          element={
            <ProtectedRoute>
              <ApplicationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Administrative Console */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/opportunities"
          element={
            <AdminRoute>
              <AdminOpportunitiesPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/organizations"
          element={
            <AdminRoute>
              <AdminOrgsSourcesPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/verification"
          element={
            <AdminRoute>
              <AdminVerificationQueuePage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <AdminRoute>
              <AdminReportsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsersPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/audit"
          element={
            <AdminRoute>
              <AdminAuditPage />
            </AdminRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
