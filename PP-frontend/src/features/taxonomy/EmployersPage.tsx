import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FlaskConical,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { INDIA_SECTORS, INDIA_STATES_DISTRICTS } from '@/data';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { taxonomyService } from '@/services/taxonomyService';
import type { EmployerOrganization } from '@/types';

const EMPLOYER_QUICK_TYPES = [
  { label: 'All Employers', orgType: '' },
  { label: 'MNCs', orgType: 'Multinational' },
  { label: 'Banks & Insurance', orgType: 'Bank' },
  { label: 'Govt & PSUs', orgType: 'Public' },
  { label: 'Construction & Mfg', orgType: 'Construction' },
  { label: 'Startups & MSMEs', orgType: 'Startup' },
  { label: 'Hospitals & Edu', orgType: 'Hospital' },
  { label: 'NGOs & Staffing', orgType: 'NGO' },
];

const COMPANY_SIZE_OPTIONS = [
  'Enterprise / MNC (1000+)',
  'Large (250-999)',
  'Medium (50-249)',
  'Startup / MSME (10-49)',
  'Small / Independent (<10)',
];

export function EmployersPage() {
  useDocumentTitle('Companies & Employers Directory');
  const [employers, setEmployers] = useState<EmployerOrganization[]>([]);
  const [query, setQuery] = useState('');
  const [orgTypeFilter, setOrgTypeFilter] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');
  const [activeChip, setActiveChip] = useState('All Employers');
  const [loading, setLoading] = useState(true);

  const debouncedQuery = useDebounce(query, 200);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    taxonomyService
      .listEmployers({
        q: debouncedQuery || undefined,
        orgType: orgTypeFilter || undefined,
        industry: industryFilter || undefined,
        state: stateFilter || undefined,
        companySize: sizeFilter || undefined,
      })
      .then((res) => {
        if (mounted) setEmployers(res);
      })
      .catch(() => {
        if (mounted) setEmployers([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [debouncedQuery, orgTypeFilter, industryFilter, stateFilter, sizeFilter]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Employer & Organization Discovery (Demo Profiles)"
        title="Companies, Banks, Govt & Employers"
        description="Explore multinational companies, Indian banks, construction firms, factories, hospitals, PSUs, startups, MSMEs, NGOs, and independent employers across India."
      />

      <Card padding="md" className="mb-6 space-y-4">
        {/* Beginner-Friendly Quick Chips */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-charcoal-600">
            Quick Filter by Organization Type
          </p>
          <div className="flex flex-wrap gap-2">
            {EMPLOYER_QUICK_TYPES.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setActiveChip(chip.label);
                  setOrgTypeFilter(chip.orgType);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  activeChip === chip.label
                    ? 'border-plum-800 bg-plum-800 text-cream-50'
                    : 'border-cream-300 bg-cream-100 text-charcoal-700 hover:bg-cream-200'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Filter Controls */}
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-charcoal-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, bank, city, or type..."
              className="pl-9"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by industry"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            >
              <option value="">All 29 Industries</option>
              {INDIA_SECTORS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by company size"
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
            >
              <option value="">Any Organization Size</option>
              {COMPANY_SIZE_OPTIONS.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select
              aria-label="Filter by state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
            >
              <option value="">All States</option>
              {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      <div className="mb-4 rounded-xl border border-gold-600/25 bg-gold-100/70 px-4 py-2.5 text-xs text-charcoal-900">
        <strong>Transparency Note:</strong> Organization profiles shown here are structured
        demonstration templates representing major Indian employer categories. PathPilot does not
        claim official partnerships unless explicitly verified.
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : employers.length === 0 ? (
        <EmptyState
          title="No employers match your current filters"
          description="Try clearing the company type or state filter to view all employer profiles."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('');
                setActiveChip('All Employers');
                setOrgTypeFilter('');
                setIndustryFilter('');
                setStateFilter('');
                setSizeFilter('');
              }}
            >
              Show All Employers
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {employers.map((emp) => (
            <Card key={emp.id} padding="md" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="plum">{emp.orgType}</Badge>
                  <Badge tone={emp.verificationTier === 'verified_partner' ? 'teal' : 'neutral'}>
                    {emp.verificationTier === 'verified_partner' ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        Verified Demo Template
                      </>
                    ) : (
                      <>
                        <FlaskConical className="h-3 w-3" />
                        {emp.verificationTier}
                      </>
                    )}
                  </Badge>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-charcoal-900">{emp.name}</h2>
                <p className="mt-0.5 text-xs font-medium text-teal-800">{emp.sector}</p>

                <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-charcoal-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-charcoal-500" />
                    {emp.headquartersCity ? `${emp.headquartersCity}, ` : ''}
                    {emp.state}
                  </span>
                  {emp.companySize && (
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-charcoal-500" />
                      {emp.companySize}
                    </span>
                  )}
                </div>

                {emp.description && (
                  <p className="mt-3 text-xs leading-relaxed text-charcoal-700">{emp.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-cream-200 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-700">
                  <Building2 className="h-3.5 w-3.5 text-plum-800" />
                  {emp.activeListingsCount} open listing{emp.activeListingsCount === 1 ? '' : 's'}
                </span>
                <Link
                  to={`/app/opportunities?employerName=${encodeURIComponent(emp.name)}`}
                >
                  <Button variant="outline" size="sm">
                    View Opportunities
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
