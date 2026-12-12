export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-cream-300 bg-cream-50 p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-5 w-2/5 rounded-lg bg-cream-200" />
            <div className="h-5 w-24 rounded-full bg-cream-200" />
          </div>
          <div className="mt-3 h-4 w-3/4 rounded-lg bg-cream-200" />
          <div className="mt-4 flex gap-2">
            <div className="h-6 w-20 rounded-full bg-cream-200" />
            <div className="h-6 w-24 rounded-full bg-cream-200" />
            <div className="h-6 w-16 rounded-full bg-cream-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
