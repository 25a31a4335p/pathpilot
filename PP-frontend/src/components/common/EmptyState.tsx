import React from 'react';
import { Inbox } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-200 text-plum-800">
        {icon || <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="text-base font-semibold text-charcoal-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-charcoal-600">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}
