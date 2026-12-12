import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  GraduationCap,
  Layers,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { taxonomyService } from '@/services/taxonomyService';
import type { IndustryOverview, JobRoleDefinition, Opportunity } from '@/types';
import { CATEGORY_LABELS } from '@/utils/format';

const BEGINNER_PRESETS: Array<{ label: string; qualification?: string; experienceLevel?: string }> = [
  { label: 'All Roles' },
  { label: 'Start Fresh (0 yrs)', experienceLevel: 'Entry / Fresher' },
  { label: '10th / 12th / ITI', qualification: 'ITI' },
  { label: 'Any Graduate', qualification: 'Bachelor' },
  { label: 'Manager / Lead', experienceLevel: 'Intermediate' },
];

export function RolesExplorerPage() {
  useDocumentTitle('Industries & Career Roles Guide');
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [industries, setIndustries] = useState<IndustryOverview[]>([]);
  const [roles, setRoles] = useState<JobRoleDefinition[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState(searchParams.get('industry') || '');
  const [selectedSubSector, setSelectedSubSector] = useState('');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [qualification, setQualification] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [activePreset, setActivePreset] = useState('All Roles');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [roleDetail, setRoleDetail] = useState<{
    role: JobRoleDefinition;
    matchingOpportunities: Opportunity[];
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 200);

  useEffect(() => {
    let mounted = true;
    taxonomyService
      .listIndustries()
      .then((res) => {
        if (mounted) setIndustries(res);
      })
      .catch(() => {
        if (mounted) setIndustries([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    taxonomyService
      .listJobRoles({
        q: debouncedQuery || undefined,
        industry: selectedIndustry || undefined,
        subSector: selectedSubSector || undefined,
        qualification: qualification || undefined,
        experienceLevel: experienceLevel || undefined,
      })
      .then((res) => {
        if (mounted) setRoles(res);
      })
      .catch(() => {
        if (mounted) setError('Could not load career roles catalog right now.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [debouncedQuery, selectedIndustry, selectedSubSector, qualification, experienceLevel]);

  useEffect(() => {
    if (!slug) {
      setRoleDetail(null);
      return;
    }
    let mounted = true;
    setDetailLoading(true);
    taxonomyService
      .getJobRoleDetail(slug)
      .then((res) => {
        if (mounted) setRoleDetail(res);
      })
      .catch(() => {
        if (mounted) setRoleDetail(null);
      })
      .finally(() => {
        if (mounted) setDetailLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const activeIndustryObj = useMemo(
    () => industries.find((ind) => ind.name === selectedIndustry),
    [industries, selectedIndustry],
  );

  const applyPreset = (preset: (typeof BEGINNER_PRESETS)[number]) => {
    setActivePreset(preset.label);
    setQualification(preset.qualification || '');
    setExperienceLevel(preset.experienceLevel || '');
  };

  // Detail View when /app/roles/:slug is open
  if (slug) {
    if (detailLoading) {
      return (
        <AppShell>
          <LoadingSkeleton rows={4} />
        </AppShell>
      );
    }
    if (!roleDetail) {
      return (
        <AppShell>
          <EmptyState
            title="Role guide not found"
            description="Choose another career role from the India-wide taxonomy."
            action={
              <Link to="/app/roles">
                <Button variant="primary">Back to All Roles</Button>
              </Link>
            }
          />
        </AppShell>
      );
    }

    const { role, matchingOpportunities } = roleDetail;

    return (
      <AppShell>
        <div className="mb-4">
          <Link
            to="/app/roles"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-plum-800 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All 29 Industries & Roles
          </Link>
        </div>

        <Card padding="lg" className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="plum">{role.sectorName}</Badge>
            <Badge tone="teal">{role.subSectorName}</Badge>
            <Badge tone="neutral">{role.jobFamily}</Badge>
            <Badge tone="gold">{role.experienceLevel}</Badge>
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-charcoal-900 sm:text-3xl">
            {role.standardTitle}
          </h1>
          <p className="mt-1 text-xs text-charcoal-600">
            <strong>Also called in India:</strong> {role.alternativeTitles.join(' · ')}
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-charcoal-700">
            {role.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to={`/app/opportunities?jobRole=${encodeURIComponent(role.standardTitle)}`}>
              <Button variant="primary">
                Find Open {role.standardTitle} Jobs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to={`/app/learning?q=${encodeURIComponent(role.learningTopics[0] || role.sectorName)}`}>
              <Button variant="outline">
                <BookOpen className="h-4 w-4" />
                Recommended Courses
              </Button>
            </Link>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <Card padding="md">
              <h2 className="text-base font-semibold text-charcoal-900">
                What You Will Do Day-to-Day (Responsibilities)
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-charcoal-700">
                {role.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="md">
              <h2 className="text-base font-semibold text-charcoal-900">
                Skills Needed for This Role
              </h2>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-plum-800">
                    Technical & Job Skills
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {role.technicalSkills.map((sk) => (
                      <Badge key={sk} tone="plum">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                    Soft & Workplace Skills
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {role.softSkills.map((sk) => (
                      <Badge key={sk} tone="teal">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card padding="md">
              <h2 className="text-base font-semibold text-charcoal-900">
                How to Qualify & Enter (Education Pathways)
              </h2>
              <div className="mt-3 space-y-3 text-sm text-charcoal-700">
                <div className="rounded-xl border border-cream-200 bg-cream-100 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-600">
                    Simple Entry Requirement
                  </p>
                  <p className="mt-1 font-medium text-charcoal-900">{role.entryRequirements}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-charcoal-700">
                      Accepted Qualifications
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-charcoal-600">
                      {role.educationalQualifications.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-charcoal-700">
                      Degree, Diploma & Vocational Tracks
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-charcoal-600">
                      {role.degreeDiplomaPathways.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                {role.certificationsLicences.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-gold-700">
                      Helpful Licences & Certifications
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {role.certificationsLicences.map((cert) => (
                        <Badge key={cert} tone="gold">
                          <Award className="h-3 w-3" />
                          {cert}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {matchingOpportunities.length > 0 && (
              <Card padding="md">
                <h2 className="text-base font-semibold text-charcoal-900">
                  Sample Opportunities Matching This Role ({matchingOpportunities.length})
                </h2>
                <div className="mt-3 space-y-3">
                  {matchingOpportunities.map((opp) => (
                    <div
                      key={opp.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-cream-200 bg-cream-50 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold text-charcoal-900">{opp.title}</p>
                        <p className="text-xs text-charcoal-600">
                          {opp.organization} · {opp.city}, {opp.state} · {CATEGORY_LABELS[opp.category]}
                        </p>
                      </div>
                      <Link to={`/app/opportunities/${opp.id}`}>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="space-y-5 lg:col-span-4">
            <Card padding="md">
              <p className="text-xs font-semibold uppercase tracking-wider text-plum-800">
                Career Growth Ladder
              </p>
              <h2 className="mt-1 text-base font-semibold text-charcoal-900">
                Where This Role Leads Next
              </h2>
              <ol className="mt-3 space-y-2">
                {role.careerProgression.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-center gap-2.5 rounded-xl border border-cream-200 bg-cream-100 px-3 py-2 text-xs font-medium text-charcoal-800"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-plum-800 text-[11px] font-bold text-cream-50">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card padding="md" className="space-y-3 text-xs">
              <div>
                <p className="font-semibold text-charcoal-800">Job Types Available</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {role.employmentTypes.map((et) => (
                    <Badge key={et} tone="neutral">
                      {et}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-charcoal-800">Where You Work</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {role.workEnvironments.map((env) => (
                    <Badge key={env} tone="neutral">
                      <MapPin className="h-3 w-3" />
                      {env}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-charcoal-800">What to Study First</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-charcoal-600">
                  {role.learningTopics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Beginner-Friendly India Career Guide"
        title="29 Industries & Job-Role Explorer"
        description="Not sure which job title fits your education or interest? Pick any industry below to understand what each role does, qualifications needed, skills required, and career growth steps."
      />

      {/* Quick Beginner Guide Banner */}
      <Card padding="md" className="mb-6 border-teal-700/20 bg-cream-50">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-charcoal-900">
                New to career planning? Start by tapping your education or stage:
              </h2>
              <p className="text-xs text-charcoal-600">
                Every role card explains responsibilities and requirements in clear everyday words.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {BEGINNER_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  activePreset === preset.label
                    ? 'border-plum-800 bg-plum-800 text-cream-50'
                    : 'border-cream-300 bg-cream-100 text-charcoal-700 hover:bg-cream-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Search & Industry Filter */}
      <Card padding="md" className="mb-6">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-charcoal-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role title (e.g. Site Engineer, PO, Nurse, Developer)..."
              className="pl-9"
            />
          </div>
          <div className="md:col-span-4">
            <Select
              aria-label="Filter by Indian industry"
              value={selectedIndustry}
              onChange={(e) => {
                setSelectedIndustry(e.target.value);
                setSelectedSubSector('');
              }}
            >
              <option value="">All 29 Indian Industries</option>
              {industries.map((ind) => (
                <option key={ind.slug} value={ind.name}>
                  {ind.displayOrder}. {ind.name} ({ind.roleCount})
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by sub-sector"
              value={selectedSubSector}
              disabled={!activeIndustryObj}
              onChange={(e) => setSelectedSubSector(e.target.value)}
            >
              <option value="">All Sub-Sectors</option>
              {(activeIndustryObj?.subSectors || []).map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* 29 Industry Selector Strip */}
        {!selectedIndustry && industries.length > 0 && (
          <div className="mt-4 border-t border-cream-200 pt-4">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-600">
              <Layers className="h-3.5 w-3.5 text-plum-800" />
              Browse All 29 Industries Across India (Click any industry to filter)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {industries.map((ind) => (
                <button
                  key={ind.slug}
                  type="button"
                  onClick={() => setSelectedIndustry(ind.name)}
                  className="rounded-lg border border-cream-300 bg-cream-100 px-2.5 py-1 text-xs font-medium text-charcoal-800 transition hover:border-plum-700 hover:bg-plum-100 hover:text-plum-900"
                >
                  {ind.name} <span className="text-charcoal-500">({ind.roleCount})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedIndustry && activeIndustryObj && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-plum-700/20 bg-plum-50/70 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-plum-900">{activeIndustryObj.name}</p>
              <p className="text-xs text-charcoal-700">{activeIndustryObj.description}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedIndustry('');
                setSelectedSubSector('');
              }}
            >
              Show All 29 Industries
            </Button>
          </div>
        )}
      </Card>

      {/* Role Cards Grid */}
      {error && (
        <Card padding="md" className="mb-6 border-orange-600/30 bg-orange-100 text-sm text-orange-800">
          {error}
        </Card>
      )}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : roles.length === 0 ? (
        <EmptyState
          title="No matching job roles found"
          description="Try clearing the search box or choosing another Indian industry."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('');
                setSelectedIndustry('');
                setSelectedSubSector('');
                applyPreset(BEGINNER_PRESETS[0]);
              }}
            >
              Reset All Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between text-xs text-charcoal-600">
            <span>
              Showing <strong className="text-charcoal-900">{roles.length}</strong> structured
              job-role guides
            </span>
            <span>Click any card for qualification, skills & career steps</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {roles.map((r) => (
              <Card
                key={r.id}
                padding="md"
                className="flex flex-col justify-between gap-3 transition hover:border-plum-700/40"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Badge tone="plum">{r.sectorName}</Badge>
                    <Badge tone="gold">{r.experienceLevel}</Badge>
                  </div>
                  <h3 className="mt-2.5 text-lg font-semibold text-charcoal-900">
                    {r.standardTitle}
                  </h3>
                  <p className="text-xs font-medium text-teal-800">
                    {r.subSectorName} · {r.jobFamily}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-charcoal-600">
                    {r.description}
                  </p>

                  <div className="mt-3 rounded-lg border border-cream-200 bg-cream-100 px-3 py-2 text-xs text-charcoal-700">
                    <span className="inline-flex items-center gap-1 font-semibold text-charcoal-900">
                      <GraduationCap className="h-3.5 w-3.5 text-plum-800" />
                      Entry Requirement:
                    </span>{' '}
                    {r.entryRequirements}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.technicalSkills.slice(0, 3).map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md border border-cream-300 bg-cream-50 px-2 py-0.5 text-[11px] font-medium text-charcoal-700"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-cream-200 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/app/roles/${r.slug}`)}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Read Simple Guide
                  </Button>
                  <Link
                    to={`/app/opportunities?jobRole=${encodeURIComponent(r.standardTitle)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-plum-800 hover:underline"
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    View Jobs
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}
