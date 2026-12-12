import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Flag,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { VerificationBadge } from '@/components/common/VerificationBadge';
import { FormField } from '@/components/forms/FormField';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { reportListingSchema, type ReportListingFormValues } from '@/schemas/applicationSchemas';
import { applicationService } from '@/services/applicationService';
import { opportunityService } from '@/services/opportunityService';
import type { Opportunity } from '@/types';
import { evaluateOpportunityFit } from '@/utils/eligibility';
import { CATEGORY_LABELS, formatDate, WORK_MODE_LABELS } from '@/utils/format';

export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, applications, toggleSaveOpportunity, markApplied, pushToast } = useApp();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  useDocumentTitle(opportunity?.title || 'Opportunity Details');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReportListingFormValues>({
    resolver: zodResolver(reportListingSchema),
    defaultValues: { reason: 'Outdated deadline', details: '' },
  });

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    opportunityService
      .getOpportunityById(id)
      .then((item) => {
        if (active) setOpportunity(item);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const tracked = applications.find((a) => a.opportunityId === opportunity?.id);

  const onReportSubmit = async (values: ReportListingFormValues) => {
    if (!opportunity) return;
    await applicationService.reportOpportunity(
      opportunity,
      user?.email || 'anonymous@demo.in',
      values,
    );
    setReportOpen(false);
    reset();
    pushToast('Report submitted to the moderation queue.', 'success');
  };

  if (loading) {
    return (
      <AppShell>
        <LoadingSkeleton rows={3} />
      </AppShell>
    );
  }

  if (!opportunity) {
    return (
      <AppShell>
        <EmptyState
          title="Opportunity not found"
          description="This demonstration listing may have been archived or removed."
          action={
            <Link to="/app/opportunities">
              <Button variant="primary" size="sm">
                Back to Explorer
              </Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const fit = evaluateOpportunityFit(opportunity, user);

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          to="/app/opportunities"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-plum-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Opportunity Explorer
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Detail */}
        <div className="space-y-5 lg:col-span-8">
          <Card padding="lg">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="plum">{CATEGORY_LABELS[opportunity.category]}</Badge>
              <Badge tone="neutral">{WORK_MODE_LABELS[opportunity.workMode]}</Badge>
              <Badge tone="neutral">{opportunity.sector}</Badge>
              {opportunity.subSectorName && (
                <Badge tone="teal">{opportunity.subSectorName}</Badge>
              )}
              <VerificationBadge status={opportunity.verificationStatus} />
            </div>

            <h1 className="mt-3 text-2xl font-semibold text-charcoal-900 sm:text-3xl">
              {opportunity.title}
            </h1>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-charcoal-700">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Building2 className="h-4 w-4 text-plum-800" />
                {opportunity.organization}
                {opportunity.organizationType ? ` (${opportunity.organizationType})` : ''}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-charcoal-500" />
                {opportunity.city}, {opportunity.district}, {opportunity.state}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <CalendarClock className="h-4 w-4 text-orange-600" />
                Deadline: {formatDate(opportunity.deadline)}
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-gold-600/25 bg-gold-100/70 px-4 py-3 text-xs text-charcoal-900">
              <strong>Source Provenance:</strong> {opportunity.sourceName} · Marked as{' '}
              <strong>Demonstration Data</strong>. Always verify official public or employer portals
              before submitting sensitive documents.
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => void markApplied(opportunity)}
                disabled={tracked?.status === 'applied'}
              >
                {tracked?.status === 'applied' ? 'Marked as Applied' : 'Mark as Applied in Tracker'}
              </Button>
              <Button variant="outline" onClick={() => void toggleSaveOpportunity(opportunity)}>
                {tracked ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 text-teal-700" />
                    {tracked.status === 'saved' ? 'Saved' : `Status: ${tracked.status}`}
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    Save Opportunity
                  </>
                )}
              </Button>
              <Button variant="ghost" onClick={() => setReportOpen(true)}>
                <Flag className="h-4 w-4" />
                Report Issue
              </Button>
              {opportunity.externalApplyUrl && (
                <a href={opportunity.externalApplyUrl} target="_blank" rel="noreferrer">
                  <Button variant="outline">
                    External Apply Link
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              )}
            </div>
          </Card>

          <Card padding="lg" className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-charcoal-900">Overview & Compensation</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{opportunity.summary}</p>
              <p className="mt-3 inline-block rounded-lg bg-cream-200 px-3 py-1.5 text-sm font-semibold text-charcoal-900 tabular-nums">
                Compensation: {opportunity.compensationLabel}
              </p>
            </div>

            <div className="border-t border-cream-200 pt-4">
              <h3 className="text-base font-semibold text-charcoal-900">Key Responsibilities</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-charcoal-700">
                {opportunity.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="border-t border-cream-200 pt-4">
              <h3 className="text-base font-semibold text-charcoal-900">Mandatory Criteria</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-charcoal-700">
                {opportunity.eligibility.mandatoryCriteria.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </Card>
        </div>

        {/* Right Rail: Hard Eligibility vs Recommendation Relevance */}
        <div className="space-y-5 lg:col-span-4">
          <Card padding="md">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              1. Do You Meet Official Rules? (Hard Eligibility)
            </p>
            <h2 className="mt-1 text-lg font-semibold text-charcoal-900">
              {fit.isEligible ? 'All Baseline Criteria Met' : 'Criteria Mismatch Detected'}
            </h2>
            <p className="mt-1 text-xs text-charcoal-600">
              Checked against degree, years of experience, and state rules before you apply.
            </p>

            <ul className="mt-4 space-y-3">
              {fit.checks.map((chk) => (
                <li
                  key={chk.label}
                  className="rounded-xl border border-cream-200 bg-cream-100 p-3 text-xs"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-charcoal-900">
                    {chk.passed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 text-orange-600" />
                    )}
                    <span>{chk.label}</span>
                  </div>
                  <p className="mt-1 text-charcoal-600">{chk.detail}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                2. How Well Do Your Skills Fit? (Relevance)
              </p>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-charcoal-900 tabular-nums">
                <Sparkles className="h-4 w-4 text-gold-600" />
                {fit.relevanceScore}%
              </span>
            </div>
            <ProgressBar value={fit.relevanceScore} tone="gold" className="my-2.5" />
            <p className="text-xs text-charcoal-600">
              Relevance estimates skill, sector, and mode alignment — separate from legal/formal
              eligibility above.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs font-semibold text-teal-800">
                  Matched Skills ({fit.matchedSkills.length})
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {fit.matchedSkills.length > 0 ? (
                    fit.matchedSkills.map((sk) => (
                      <Badge key={sk} tone="teal">
                        {sk}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-charcoal-500">None matched yet</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-orange-700">
                  Skill Gaps ({fit.missingSkills.length})
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {fit.missingSkills.length > 0 ? (
                    fit.missingSkills.map((sk) => (
                      <Badge key={sk} tone="orange">
                        {sk}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-teal-800">All required skills covered</span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Listing Issue"
        subtitle="Flag outdated deadlines, unclear compensation, or source discrepancies."
      >
        <form onSubmit={handleSubmit(onReportSubmit)} className="space-y-4">
          <FormField label="Reason" htmlFor="rep-reason" error={errors.reason?.message} required>
            <Select id="rep-reason" {...register('reason')}>
              <option value="Outdated deadline">Outdated deadline</option>
              <option value="Misleading compensation">Misleading compensation</option>
              <option value="Unverified source">Unverified source</option>
              <option value="Duplicate listing">Duplicate listing</option>
            </Select>
          </FormField>

          <FormField label="Details" htmlFor="rep-details" error={errors.details?.message} required>
            <Textarea
              id="rep-details"
              rows={4}
              placeholder="Explain what needs verification or correction..."
              {...register('details')}
            />
          </FormField>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isLoading={isSubmitting}>
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
