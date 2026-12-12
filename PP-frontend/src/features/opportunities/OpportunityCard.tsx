import {
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { VerificationBadge } from '@/components/common/VerificationBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { Opportunity } from '@/types';
import { evaluateOpportunityFit } from '@/utils/eligibility';
import { CATEGORY_LABELS, daysUntil, formatDate, WORK_MODE_LABELS } from '@/utils/format';

interface OpportunityCardProps {
  opportunity: Opportunity;
}

export function OpportunityCard({ opportunity }: OpportunityCardProps) {
  const { user, applications, toggleSaveOpportunity } = useApp();
  const fit = evaluateOpportunityFit(opportunity, user);
  const tracked = applications.find((a) => a.opportunityId === opportunity.id);
  const isSaved = Boolean(tracked);
  const remainingDays = daysUntil(opportunity.deadline);

  return (
    <Card padding="md" interactive className="flex flex-col justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="plum">{CATEGORY_LABELS[opportunity.category]}</Badge>
            <Badge tone="neutral">{WORK_MODE_LABELS[opportunity.workMode]}</Badge>
            <VerificationBadge status={opportunity.verificationStatus} />
          </div>
          <button
            type="button"
            onClick={() => void toggleSaveOpportunity(opportunity)}
            aria-label={isSaved ? 'Remove from saved' : 'Save opportunity'}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              isSaved
                ? 'border-teal-700/30 bg-teal-100 text-teal-800'
                : 'border-cream-300 bg-cream-50 text-charcoal-700 hover:bg-cream-200'
            }`}
          >
            {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            {tracked ? (tracked.status === 'saved' ? 'Saved' : 'Tracked') : 'Save'}
          </button>
        </div>

        <Link
          to={`/app/opportunities/${opportunity.id}`}
          className="mt-3 block text-lg font-semibold text-charcoal-900 hover:text-plum-800"
        >
          {opportunity.title}
        </Link>
        <p className="mt-0.5 text-sm font-medium text-charcoal-700">
          {opportunity.organization}
          {opportunity.organizationType && (
            <span className="ml-1.5 text-xs font-normal text-charcoal-500">
              · {opportunity.organizationType}
            </span>
          )}
        </p>
        <p className="mt-2 line-clamp-2 text-sm text-charcoal-600">{opportunity.summary}</p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-charcoal-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-charcoal-500" />
            {opportunity.city}, {opportunity.state}
          </span>
          <span className="font-semibold text-charcoal-900 tabular-nums">
            {opportunity.compensationLabel}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <CalendarClock className="h-3.5 w-3.5 text-charcoal-500" />
            Deadline: {formatDate(opportunity.deadline)}
            {remainingDays >= 0 && remainingDays <= 14 && (
              <span className="font-semibold text-orange-700">({remainingDays}d left)</span>
            )}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {opportunity.requiredSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-cream-300 bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-charcoal-700"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
              fit.isEligible
                ? 'bg-teal-100 text-teal-800'
                : 'bg-orange-100 text-orange-700'
            }`}
          >
            <CheckCircle2 className="h-3 w-3" />
            {fit.isEligible ? 'You Qualify' : 'Check Criteria'}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-charcoal-700 tabular-nums">
            <Sparkles className="h-3 w-3 text-gold-700" />
            Match Score: {fit.relevanceScore}%
          </span>
        </div>

        <Link to={`/app/opportunities/${opportunity.id}`}>
          <Button variant="outline" size="sm">
            See Details &amp; Apply
          </Button>
        </Link>
      </div>
    </Card>
  );
}
