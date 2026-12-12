import React from 'react';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-charcoal-900">
        {label}
        {required && <span className="ml-0.5 text-orange-600">*</span>}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-orange-700">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-charcoal-500">{hint}</p>
      ) : null}
    </div>
  );
}
