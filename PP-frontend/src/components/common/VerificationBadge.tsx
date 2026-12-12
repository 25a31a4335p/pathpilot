import { AlertTriangle, CheckCircle2, Clock, FlaskConical } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { VerificationStatus } from '@/types';

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  if (status === 'source_linked') {
    return (
      <Badge tone="teal">
        <CheckCircle2 className="h-3 w-3" />
        Source-Linked (Demo)
      </Badge>
    );
  }
  if (status === 'pending_review') {
    return (
      <Badge tone="gold">
        <Clock className="h-3 w-3" />
        Pending Review
      </Badge>
    );
  }
  if (status === 'flagged') {
    return (
      <Badge tone="orange">
        <AlertTriangle className="h-3 w-3" />
        Flagged for Check
      </Badge>
    );
  }
  return (
    <Badge tone="neutral">
      <FlaskConical className="h-3 w-3" />
      Demonstration Sample
    </Badge>
  );
}
