import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Filter, RotateCcw } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { SearchInput } from '@/components/common/SearchInput';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { COMMON_SKILLS, INDIA_SECTORS, INDIA_STATES_DISTRICTS } from '@/data';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePagination } from '@/hooks/usePagination';
import { opportunityService } from '@/services/opportunityService';
import type {
  Opportunity,
  OpportunityCategory,
  OpportunityFilters,
  QualificationLevel,
  WorkMode,
} from '@/types';
import { CATEGORY_LABELS, QUALIFICATION_LABELS, WORK_MODE_LABELS } from '@/utils/format';
import { OpportunityCard } from './OpportunityCard';

const DEFAULT_FILTERS: OpportunityFilters = {
  query: '',
  category: 'all',
  sector: '',
  subSector: '',
  jobRole: '',
  employerName: '',
  orgType: '',
  companySize: '',
  state: '',
  district: '',
  city: '',
  qualification: 'all',
  experienceBand: 'all',
  skill: '',
  workMode: 'all',
  minMonthlyINR: 0,
  deadlineWithinDays: 'all',
  sortBy: 'relevance',
};

const QUICK_FILTER_PRESETS: Array<{ label: string; patch: Partial<OpportunityFilters> }> = [
  { label: 'All Opportunities', patch: {} },
  { label: 'Freshers & Internships', patch: { experienceBand: 'fresher' } },
  { label: '10th / 12th / ITI', patch: { qualification: 'iti_diploma' } },
  { label: 'Work From Home', patch: { workMode: 'remote' } },
  { label: 'Govt & PSU', patch: { category: 'psu' } },
  { label: 'MNC & IT', patch: { orgType: 'Multinational' } },
  { label: 'Banks & Finance', patch: { sector: 'Banking, Financial Services and Insurance' } },
  { label: 'Construction & Field', patch: { sector: 'Construction, Civil Engineering and Infrastructure' } },
];

export function OpportunityExplorerPage() {
  useDocumentTitle('Opportunity Explorer');
  const { user } = useApp();
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState<OpportunityFilters>(() => ({
    ...DEFAULT_FILTERS,
    query: searchParams.get('q') || '',
    category: (searchParams.get('category') as OpportunityCategory) || 'all',
    sector: searchParams.get('sector') || '',
    subSector: searchParams.get('subSector') || '',
    jobRole: searchParams.get('jobRole') || '',
    employerName: searchParams.get('employerName') || '',
    orgType: searchParams.get('orgType') || '',
    workMode: (searchParams.get('workMode') as WorkMode) || 'all',
  }));
  const [activePresetLabel, setActivePresetLabel] = useState('All Opportunities');
  const [showAdvancedSidebar, setShowAdvancedSidebar] = useState(
    Boolean(
      searchParams.get('employerName') ||
        searchParams.get('orgType') ||
        searchParams.get('jobRole'),
    ),
  );
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(filters.query, 200);
  const debouncedCity = useDebounce(filters.city, 200);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    opportunityService
      .listOpportunities(
        {
          ...filters,
          query: debouncedQuery,
          city: debouncedCity,
        },
        user,
      )
      .then((res) => {
        if (mounted) setItems(res);
      })
      .catch(() => {
        if (mounted) setError('Unable to load opportunities right now. Please retry.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [filters, debouncedQuery, debouncedCity, user]);

  const { page, setPage, totalPages, totalItems, paginatedItems } = usePagination(items, 6);

  const districtOptions = filters.state ? INDIA_STATES_DISTRICTS[filters.state] || [] : [];

  const updateFilter = <K extends keyof OpportunityFilters>(
    key: K,
    value: OpportunityFilters[K],
  ) => {
    setPage(1);
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'state') next.district = '';
      return next;
    });
  };

  const resetFilters = () => {
    setPage(1);
    setActivePresetLabel('All Opportunities');
    setFilters(DEFAULT_FILTERS);
  };

  const applyQuickPreset = (preset: (typeof QUICK_FILTER_PRESETS)[number]) => {
    setPage(1);
    setActivePresetLabel(preset.label);
    setFilters({ ...DEFAULT_FILTERS, ...preset.patch });
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Multi-Sector Discovery (Demo Dataset)"
        title="Opportunity Explorer"
        description="Search across full-time roles, apprenticeships, PSU & civic samples, returnships, freelance mandates, and remote work across India."
        actions={
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setShowFiltersMobile((v) => !v)}
          >
            <Filter className="h-4 w-4" />
            {showFiltersMobile ? 'Hide Filters' : 'Show Filters'}
          </Button>
        }
      />

      {/* Search & Sort Bar */}
      <Card padding="md" className="mb-6 space-y-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-charcoal-600">
            Quick Filter (1-Click Beginner Presets)
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_FILTER_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyQuickPreset(preset)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  activePresetLabel === preset.label
                    ? 'border-plum-800 bg-plum-800 text-cream-50'
                    : 'border-cream-300 bg-cream-100 text-charcoal-700 hover:bg-cream-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex-1">
            <SearchInput
              value={filters.query}
              onChange={(val) => updateFilter('query', val)}
              suggestions={[
                'Solar Microgrid',
                'Public Health',
                'Returnship',
                'EV Two-Wheeler',
                'GST & Bookkeeping',
                'CNC',
              ]}
              placeholder="Search title, organization, skill, state, or city..."
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Select
              aria-label="Sort opportunities"
              value={filters.sortBy}
              onChange={(e) =>
                updateFilter('sortBy', e.target.value as OpportunityFilters['sortBy'])
              }
              className="w-48"
            >
              <option value="relevance">Sort: Best Relevance</option>
              <option value="deadline_soonest">Sort: Deadline Soonest</option>
              <option value="compensation_desc">Sort: Highest Compensation</option>
              <option value="newest">Sort: Recently Added</option>
            </Select>
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Clear All
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside
          className={`space-y-4 lg:col-span-4 xl:col-span-3 ${
            showFiltersMobile ? 'block' : 'hidden lg:block'
          }`}
        >
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between border-b border-cream-200 pb-2.5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-charcoal-700">
                Filters
              </h2>
              <span className="text-xs text-charcoal-500 tabular-nums">{totalItems} matches</span>
            </div>

            <div>
              <label htmlFor="flt-cat" className="mb-1 block text-xs font-medium text-charcoal-700">
                Employment Category
              </label>
              <Select
                id="flt-cat"
                value={filters.category}
                onChange={(e) =>
                  updateFilter('category', e.target.value as OpportunityFilters['category'])
                }
              >
                <option value="all">All 12 Categories</option>
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="flt-sector" className="mb-1 block text-xs font-medium text-charcoal-700">
                Sector / Industry
              </label>
              <Select
                id="flt-sector"
                value={filters.sector}
                onChange={(e) => updateFilter('sector', e.target.value)}
              >
                <option value="">All Sectors</option>
                {INDIA_SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label htmlFor="flt-state" className="mb-1 block text-xs font-medium text-charcoal-700">
                  State / UT
                </label>
                <Select
                  id="flt-state"
                  value={filters.state}
                  onChange={(e) => updateFilter('state', e.target.value)}
                >
                  <option value="">All India</option>
                  {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label htmlFor="flt-dist" className="mb-1 block text-xs font-medium text-charcoal-700">
                  District
                </label>
                <Select
                  id="flt-dist"
                  value={filters.district}
                  disabled={!filters.state}
                  onChange={(e) => updateFilter('district', e.target.value)}
                >
                  <option value="">All Districts</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label htmlFor="flt-city" className="mb-1 block text-xs font-medium text-charcoal-700">
                  City / Town
                </label>
                <Input
                  id="flt-city"
                  placeholder="e.g., Pune, Kochi"
                  value={filters.city}
                  onChange={(e) => updateFilter('city', e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="flt-qual" className="mb-1 block text-xs font-medium text-charcoal-700">
                Qualification Eligible
              </label>
              <Select
                id="flt-qual"
                value={filters.qualification}
                onChange={(e) =>
                  updateFilter('qualification', e.target.value as QualificationLevel | 'all')
                }
              >
                <option value="all">Any Qualification</option>
                {Object.entries(QUALIFICATION_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="flt-exp" className="mb-1 block text-xs font-medium text-charcoal-700">
                Experience Level
              </label>
              <Select
                id="flt-exp"
                value={filters.experienceBand}
                onChange={(e) =>
                  updateFilter(
                    'experienceBand',
                    e.target.value as OpportunityFilters['experienceBand'],
                  )
                }
              >
                <option value="all">Any Experience</option>
                <option value="fresher">Fresher / 0 years</option>
                <option value="1_3">0 – 3 years</option>
                <option value="3_7">2 – 7 years</option>
                <option value="7_plus">5+ years</option>
              </Select>
            </div>

            <div>
              <label htmlFor="flt-skill" className="mb-1 block text-xs font-medium text-charcoal-700">
                Skill Focus
              </label>
              <Select
                id="flt-skill"
                value={filters.skill}
                onChange={(e) => updateFilter('skill', e.target.value)}
              >
                <option value="">All Skills</option>
                {COMMON_SKILLS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="flt-wm" className="mb-1 block text-xs font-medium text-charcoal-700">
                Work Mode
              </label>
              <Select
                id="flt-wm"
                value={filters.workMode}
                onChange={(e) =>
                  updateFilter('workMode', e.target.value as WorkMode | 'all')
                }
              >
                <option value="all">All Work Modes</option>
                {Object.entries(WORK_MODE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="flt-sal" className="mb-1 block text-xs font-medium text-charcoal-700">
                Minimum Monthly Compensation (₹)
              </label>
              <Select
                id="flt-sal"
                value={String(filters.minMonthlyINR)}
                onChange={(e) => updateFilter('minMonthlyINR', Number(e.target.value))}
              >
                <option value="0">Any stipend / salary</option>
                <option value="15000">₹15,000+ / month</option>
                <option value="25000">₹25,000+ / month</option>
                <option value="40000">₹40,000+ / month</option>
                <option value="60000">₹60,000+ / month</option>
              </Select>
            </div>

            <div>
              <label htmlFor="flt-dl" className="mb-1 block text-xs font-medium text-charcoal-700">
                Application Deadline Window
              </label>
              <Select
                id="flt-dl"
                value={String(filters.deadlineWithinDays)}
                onChange={(e) =>
                  updateFilter(
                    'deadlineWithinDays',
                    e.target.value === 'all' ? 'all' : Number(e.target.value),
                  )
                }
              >
                <option value="all">Any deadline</option>
                <option value="30">Closing within 30 days</option>
                <option value="45">Closing within 45 days</option>
                <option value="60">Closing within 60 days</option>
              </Select>
            </div>

            <div className="border-t border-cream-200 pt-3">
              <button
                type="button"
                onClick={() => setShowAdvancedSidebar((prev) => !prev)}
                className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wider text-plum-800"
              >
                <span>Employer &amp; Role Filters</span>
                {showAdvancedSidebar ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showAdvancedSidebar && (
                <div className="mt-3 space-y-3">
                  <div>
                    <label
                      htmlFor="flt-role"
                      className="mb-1 block text-xs font-medium text-charcoal-700"
                    >
                      Job Role Title
                    </label>
                    <Input
                      id="flt-role"
                      placeholder="e.g., Site Engineer, PO"
                      value={filters.jobRole || ''}
                      onChange={(e) => updateFilter('jobRole', e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="flt-orgtype"
                      className="mb-1 block text-xs font-medium text-charcoal-700"
                    >
                      Employer Type
                    </label>
                    <Select
                      id="flt-orgtype"
                      value={filters.orgType || ''}
                      onChange={(e) => updateFilter('orgType', e.target.value)}
                    >
                      <option value="">All Employer Types</option>
                      <option value="Multinational">Multinational Corporation (MNC)</option>
                      <option value="Indian Multinational">Indian MNC</option>
                      <option value="Bank">Public / Private / Foreign Bank</option>
                      <option value="Public Sector Undertaking">PSU</option>
                      <option value="Construction">Construction Contractor</option>
                      <option value="Manufacturing">Manufacturing Plant</option>
                      <option value="Hospital">Hospital / Healthcare Group</option>
                      <option value="Startup">Startup</option>
                      <option value="MSME">MSME / Small Business</option>
                      <option value="NGO">NGO / Social Impact</option>
                    </Select>
                  </div>
                  <div>
                    <label
                      htmlFor="flt-employer"
                      className="mb-1 block text-xs font-medium text-charcoal-700"
                    >
                      Company / Employer Name
                    </label>
                    <Input
                      id="flt-employer"
                      placeholder="e.g., ApexGlobal, BuildRight"
                      value={filters.employerName || ''}
                      onChange={(e) => updateFilter('employerName', e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="flt-size"
                      className="mb-1 block text-xs font-medium text-charcoal-700"
                    >
                      Company Size
                    </label>
                    <Select
                      id="flt-size"
                      value={filters.companySize || ''}
                      onChange={(e) => updateFilter('companySize', e.target.value)}
                    >
                      <option value="">Any Size</option>
                      <option value="Enterprise / MNC (1000+)">Enterprise / MNC (1000+)</option>
                      <option value="Large (250-999)">Large (250-999)</option>
                      <option value="Medium (50-249)">Medium (50-249)</option>
                      <option value="Startup / MSME (10-49)">Startup / MSME (10-49)</option>
                    </Select>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </aside>

        {/* Results */}
        <div className="space-y-4 lg:col-span-8 xl:col-span-9">
          {error ? (
            <EmptyState
              title="Unable to load listings"
              description={error}
              action={
                <Button variant="primary" size="sm" onClick={resetFilters}>
                  Retry
                </Button>
              }
            />
          ) : loading ? (
            <LoadingSkeleton rows={4} />
          ) : paginatedItems.length === 0 ? (
            <EmptyState
              title="No matching demonstration opportunities"
              description="Try broadening your state, qualification, or compensation filters to see more samples."
              action={
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 xl:grid-cols-2">
                {paginatedItems.map((opp) => (
                  <OpportunityCard key={opp.id} opportunity={opp} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={totalItems}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
