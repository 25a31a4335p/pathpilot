import { useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Landmark,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { USER_MODE_LIST } from '@/data';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { UserMode } from '@/types';

export function LandingPage() {
  useDocumentTitle('India-Wide Career & Opportunity Intelligence');
  const { user } = useApp();
  const [selectedPreviewMode, setSelectedPreviewMode] = useState<UserMode>('job_seeker');

  const activeModeMeta =
    USER_MODE_LIST.find((m) => m.id === selectedPreviewMode) || USER_MODE_LIST[0];

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="border-b border-cream-300 bg-gradient-to-b from-cream-50 to-cream-100 px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Badge tone="teal" className="mb-4">
              <Sparkles className="h-3.5 w-3.5" />
              India-Wide Career, Livelihood & Scheme Intelligence
            </Badge>
            <h1 className="text-4xl font-semibold leading-tight text-charcoal-900 sm:text-5xl">
              Navigate opportunities across India with{' '}
              <span className="text-plum-800 italic">verified eligibility</span>, not guesswork.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal-600 sm:text-lg">
              PathPilot brings together private-sector jobs, MNC &amp; bank careers, construction &amp;
              skilled trades, apprenticeships, public schemes, and step-by-step career guides across
              all 29 Indian industries — written simply so anyone can start with confidence.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {user ? (
                <Link to="/app/dashboard">
                  <Button variant="primary" size="lg">
                    Continue to Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button variant="primary" size="lg">
                      Create Free Account
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline" size="lg">
                      Sign In / Explore Demo
                    </Button>
                  </Link>
                </>
              )}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-cream-300 pt-6 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Coverage
                </p>
                <p className="mt-1 text-sm font-semibold text-charcoal-900">
                  29 Indian Industries · 80+ Job Roles
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Personalization
                </p>
                <p className="mt-1 text-sm font-semibold text-charcoal-900">
                  8 Dedicated User Modes
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Clarity Standard
                </p>
                <p className="mt-1 text-sm font-semibold text-charcoal-900">
                  Eligibility ≠ Relevance
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card padding="lg" className="border-plum-700/20 bg-cream-50">
              <div className="flex items-center justify-between border-b border-cream-200 pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    Interactive Mode Preview
                  </p>
                  <h2 className="text-xl font-semibold text-charcoal-900">
                    {activeModeMeta.label} Experience
                  </h2>
                </div>
                <Badge tone="plum">Demo Preview</Badge>
              </div>
              <p className="mt-3 text-sm text-charcoal-600">{activeModeMeta.description}</p>
              <div className="mt-4 rounded-xl border border-cream-300 bg-cream-100 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Dashboard Focus
                </p>
                <p className="mt-1 text-sm font-medium text-charcoal-900">
                  {activeModeMeta.insightFocus}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {activeModeMeta.priorityModules.map((m) => (
                    <li key={m.label} className="flex items-center gap-2 text-xs text-charcoal-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                      <span>
                        <strong>{m.label}:</strong> {m.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {USER_MODE_LIST.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setSelectedPreviewMode(mode.id)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      selectedPreviewMode === mode.id
                        ? 'border-plum-800 bg-plum-800 text-cream-50'
                        : 'border-cream-300 bg-cream-50 text-charcoal-700 hover:bg-cream-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How PathPilot Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Structured Intelligence
          </p>
          <h2 className="mt-1 text-3xl font-semibold text-charcoal-900">How PathPilot works</h2>
          <p className="mt-2 text-sm text-charcoal-600">
            Built to replace fragmented job boards, confusing scheme PDFs, and unverified forwards.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Choose your mode & baseline profile',
              body: 'Select whether you are a Student, Skilled Worker, Career Returner, Entrepreneur, or another mode. Switch modes anytime without losing history.',
            },
            {
              step: '02',
              title: 'Evaluate real eligibility vs. fit',
              body: 'Hard requirements (education, experience band, state rules) are separated from skill relevance scores so you never waste time on ineligible applications.',
            },
            {
              step: '03',
              title: 'Close skill gaps & track deadlines',
              body: 'Follow sector roadmaps, discover subsidized training or schemes, and keep notes and deadline reminders in one application tracker.',
            },
          ].map((item) => (
            <Card key={item.step} padding="lg">
              <span className="font-mono text-xs font-bold text-orange-600">STEP {item.step}</span>
              <h3 className="mt-2 text-lg font-semibold text-charcoal-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 8 User Modes */}
      <section id="modes" className="border-y border-cream-300 bg-cream-50 px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-plum-800">
                Built for Every Citizen Journey
              </p>
              <h2 className="mt-1 text-3xl font-semibold text-charcoal-900">
                Eight tailored user modes
              </h2>
            </div>
            <Link to="/register">
              <Button variant="outline" size="sm">
                Select your mode during setup
              </Button>
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {USER_MODE_LIST.map((m) => (
              <Card key={m.id} padding="md" interactive>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-charcoal-900">{m.label}</h3>
                  <Layers className="h-4 w-4 text-plum-700" />
                </div>
                <p className="mt-1 text-xs font-medium text-teal-700">{m.tagline}</p>
                <p className="mt-2 text-xs leading-relaxed text-charcoal-600">{m.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Modules */}
      <section id="modules" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Unified Workspace
          </p>
          <h2 className="mt-1 text-3xl font-semibold text-charcoal-900">
            Core intelligence modules
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Briefcase,
              title: 'Opportunity Explorer',
              desc: '12 opportunity categories from full-time & PSU samples to apprenticeships, returnships, and freelance retainers across Indian states.',
            },
            {
              icon: Compass,
              title: 'Career Intelligence',
              desc: 'Multi-stage career pathways, qualification matching, and transparent skill-gap breakdowns.',
            },
            {
              icon: Landmark,
              title: 'Schemes & Scholarships',
              desc: 'Searchable central and state welfare schemes, scholarships, trade programs, and MSME entrepreneurship support.',
            },
            {
              icon: BookOpen,
              title: 'Learning & Certifications',
              desc: 'Practical workshops, free public courses, cohort programs, and certification progress tracking.',
            },
            {
              icon: BookmarkCheck,
              title: 'Application Tracker',
              desc: 'Track status transitions from Saved to Offer, log private notes, and set deadline reminders.',
            },
            {
              icon: ShieldCheck,
              title: 'Trust & Data Governance',
              desc: 'Clear verification badges, source provenance, and separate backend-controlled administrative moderation.',
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <Card key={mod.title} padding="md">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-plum-100 text-plum-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-charcoal-900">{mod.title}</h3>
                <p className="mt-1.5 text-sm text-charcoal-600">{mod.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Trust & Verification */}
      <section id="trust" className="border-t border-cream-300 bg-plum-900 px-4 py-14 text-cream-100 sm:px-6">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Badge tone="gold" className="mb-3">
              Trust & Verification Standard
            </Badge>
            <h2 className="text-3xl font-semibold text-cream-50">
              Honest source provenance — never disguised sample data
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream-200/90">
              Every listing and scheme card carries explicit verification metadata, source
              attribution, and deadline tracking. While running without a live backend, PathPilot
              clearly marks demonstration records so users never mistake sample templates for live
              gazette notifications.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-plum-700 bg-plum-950/70 p-6">
              <h3 className="text-base font-semibold text-cream-50">Ready to explore PathPilot?</h3>
              <p className="mt-1.5 text-xs text-cream-200/80">
                Sign in with a one-click demo account or register your own persistent demo profile.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to="/login">
                  <Button variant="accent" size="md">
                    Launch Demo Workspace
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary" size="md">
                    Register New Profile
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
