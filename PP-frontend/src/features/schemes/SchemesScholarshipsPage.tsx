import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  FlaskConical,
  Landmark,
} from 'lucide-react';
import { useApp } from '@/app/AppProviders';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { careerService } from '@/services/careerService';
import type { SchemeOrScholarship } from '@/types';
import { formatDate, QUALIFICATION_LABELS, QUALIFICATION_RANK } from '@/utils/format';

const KIND_LABELS: Record<SchemeOrScholarship['kind'], string> = {
  govt_scheme: 'Government Scheme',
  scholarship: 'Scholarship',
  skill_program: 'Skill Development Program',
  training_initiative: 'Training Initiative',
  entrepreneurship_support: 'Entrepreneurship Support',
};

export function SchemesScholarshipsPage() {
  useDocumentTitle('Schemes & Scholarships');
  const { user } = useApp();
  const [items, setItems] = useState<SchemeOrScholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');

  useEffect(() => {
    let active = true;
    careerService
      .listSchemes()
      .then((res) => {
        if (active) setItems(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.ministryOrBody.toLowerCase().includes(q) ||
        item.benefitsSummary.toLowerCase().includes(q) ||
        item.stateCoverage.toLowerCase().includes(q)
      );
    });
  }, [items, query, kindFilter, levelFilter]);

  const userRank = QUALIFICATION_RANK[user?.highestQualification || '10th_pass'];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Public Support & Welfare Index (Demo Samples)"
        title="Government Schemes & Scholarships"
        description="Search central and state programs, student scholarships, skill development grants, and entrepreneurship support."
      />

      <div className="mb-5 rounded-xl border border-gold-600/30 bg-gold-100/80 px-4 py-3 text-xs text-charcoal-900">
        <strong>Transparency Notice:</strong> Entries below are structured demonstration templates
        showing how PathPilot displays eligibility, benefits, and provenance. Always verify live
        schemes on official government portals (such as NSP, myScheme, or state mission portals).
      </div>

      <Card padding="md" className="mb-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex-1">
            <SearchInput
              value={query}
              onChange={setQuery}
              suggestions={['Scholarship', 'Apprenticeship', 'MSME', 'Career Returner', 'Agri-Solar']}
              placeholder="Search schemes, scholarships, benefits, or state coverage..."
            />
          </div>
          <Select
            aria-label="Filter by program category"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="md:w-56"
          >
            <option value="all">All Program Types</option>
            {Object.entries(KIND_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter by central or state level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="md:w-40"
          >
            <option value="all">Central & State</option>
            <option value="Central">Central</option>
            <option value="State">State</option>
          </Select>
        </div>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching schemes or scholarships"
          description="Clear or adjust your search filters to view available demonstration programs."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('');
                setKindFilter('all');
                setLevelFilter('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((item) => {
            const qualEligible = userRank >= QUALIFICATION_RANK[item.minQualification];
            return (
              <Card key={item.id} padding="md" className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="plum">{KIND_LABELS[item.kind]}</Badge>
                      <Badge tone="neutral">{item.level}</Badge>
                    </div>
                    <Badge tone={item.verificationStatus === 'source_linked' ? 'teal' : 'neutral'}>
                      {item.verificationStatus === 'source_linked' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Source-Linked (Demo)
                        </>
                      ) : (
                        <>
                          <FlaskConical className="h-3 w-3" />
                          Demo Sample
                        </>
                      )}
                    </Badge>
                  </div>

                  <h2 className="mt-3 text-lg font-semibold text-charcoal-900">{item.title}</h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-charcoal-600">
                    <Landmark className="h-3.5 w-3.5 text-plum-800" />
                    {item.ministryOrBody} · Coverage: {item.stateCoverage}
                  </p>

                  <div className="mt-3 rounded-xl border border-cream-200 bg-cream-100 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                      Benefits
                    </p>
                    <p className="mt-1 text-sm text-charcoal-800">{item.benefitsSummary}</p>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs font-semibold text-charcoal-800">
                      Eligibility Criteria (Min: {QUALIFICATION_LABELS[item.minQualification]})
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-charcoal-600">
                      {item.eligibilitySummary.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  {item.requiredDocuments && item.requiredDocuments.length > 0 && (
                    <div className="mt-3 rounded-xl border border-cream-200 bg-cream-50 p-3">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-800">
                        <FileText className="h-3.5 w-3.5 text-plum-800" />
                        Documents Usually Needed
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {item.requiredDocuments.map((doc) => (
                          <span
                            key={doc}
                            className="rounded-md border border-cream-300 bg-cream-100 px-2 py-0.5 text-[11px] text-charcoal-700"
                          >
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.applicationProcedure && item.applicationProcedure.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-charcoal-800">
                        Simple Step-by-Step How to Apply
                      </p>
                      <ol className="mt-1 list-decimal space-y-1 pl-4 text-xs text-charcoal-600">
                        {item.applicationProcedure.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 pt-3 text-xs">
                  <span className={qualEligible ? 'font-semibold text-teal-800' : 'text-orange-700'}>
                    {qualEligible ? 'Meets baseline qualification' : 'Check qualification rule'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-charcoal-600 tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Deadline: {formatDate(item.deadline)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-charcoal-500">
                  <span>Source: {item.sourcePortalLabel}</span>
                  {item.officialSourceUrl && (
                    <a
                      href={item.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-plum-800 hover:underline"
                    >
                      Official Reference
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
