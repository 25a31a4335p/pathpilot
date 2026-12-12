import React from 'react';
import { cn } from '@/utils/cn';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm text-charcoal-900 placeholder:text-charcoal-500 transition focus:border-plum-800 focus:outline-none disabled:bg-cream-200/70',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm text-charcoal-900 transition focus:border-plum-800 focus:outline-none disabled:bg-cream-200/70',
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-charcoal-900 placeholder:text-charcoal-500 transition focus:border-plum-800 focus:outline-none disabled:bg-cream-200/70',
      className,
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';
