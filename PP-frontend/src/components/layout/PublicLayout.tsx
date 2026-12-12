import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { DemoBanner } from '@/components/common/DemoBanner';
import { Button } from '@/components/ui/Button';
import { BrandLogo } from './BrandLogo';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user } = useApp();

  return (
    <div className="flex min-h-screen flex-col bg-cream-100 text-charcoal-900">
      <DemoBanner />
      <header className="sticky top-0 z-30 border-b border-cream-300 bg-cream-50/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandLogo to="/" />
          <nav aria-label="Public navigation" className="hidden items-center gap-6 text-sm font-medium text-charcoal-700 md:flex">
            <a href="#how-it-works" className="hover:text-plum-800">
              How it works
            </a>
            <a href="#modes" className="hover:text-plum-800">
              8 User Modes
            </a>
            <a href="#modules" className="hover:text-plum-800">
              Modules
            </a>
            <a href="#trust" className="hover:text-plum-800">
              Trust & Verification
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            {user ? (
              <Link to="/app/dashboard">
                <Button variant="primary" size="sm">
                  Open Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-cream-300 bg-charcoal-950 px-4 py-10 text-cream-200 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <BrandLogo to="/" light />
            <p className="mt-2 max-w-md text-xs text-cream-300/80">
              An India-wide career, livelihood, scheme, and skill intelligence frontend built for
              transparent eligibility checks and multi-sector discovery.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-cream-200/90">
            <Link to="/login" className="hover:underline">
              Sign In
            </Link>
            <Link to="/register" className="hover:underline">
              Create Account
            </Link>
            <Link to="/app/opportunities" className="hover:underline">
              Opportunity Explorer
            </Link>
            <Link to="/app/schemes" className="hover:underline">
              Schemes & Scholarships
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
