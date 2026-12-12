import { useState } from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  suggestions?: string[];
  onSubmit?: (value: string) => void;
  ariaLabel?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search opportunities, skills, states, or sectors...',
  suggestions = [],
  onSubmit,
  ariaLabel = 'Search',
}: SearchInputProps) {
  const [focused, setFocused] = useState(false);

  const filteredSuggestions = value.trim()
    ? suggestions
        .filter((s) => s.toLowerCase().includes(value.toLowerCase()) && s.toLowerCase() !== value.toLowerCase())
        .slice(0, 5)
    : suggestions.slice(0, 5);

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-charcoal-500" />
        <input
          type="search"
          value={value}
          aria-label={ariaLabel}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 150)}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onSubmit) {
              onSubmit(value);
              setFocused(false);
            }
          }}
          placeholder={placeholder}
          className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 pl-10 pr-9 text-sm text-charcoal-900 placeholder:text-charcoal-500 focus:border-plum-800 focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 rounded-md p-1 text-charcoal-500 hover:bg-cream-200 hover:text-charcoal-900"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {focused && filteredSuggestions.length > 0 && (
        <div
          role="listbox"
          className="absolute z-30 mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 p-1.5 shadow-elevated"
        >
          <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
            Suggested queries
          </p>
          {filteredSuggestions.map((item) => (
            <button
              key={item}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(item);
                onSubmit?.(item);
                setFocused(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-charcoal-800 hover:bg-cream-200"
            >
              <Search className="h-3.5 w-3.5 text-charcoal-500" />
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
