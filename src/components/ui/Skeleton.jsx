/**
 * Reusable Skeleton loading placeholder.
 * Matches dark theme with animate-pulse.
 */

export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={`bg-slate-200 dark:bg-slate-700/50 animate-pulse rounded-lg ${className}`}
      {...props}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-4 md:p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Skeleton className="w-8 h-8 rounded-lg" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-7 w-32" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="h-2.5 w-24" />
      </div>
      <div className="space-y-1.5 text-right">
        <Skeleton className="h-3.5 w-20 ml-auto" />
        <Skeleton className="h-2.5 w-12 ml-auto" />
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 8 }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-surface-border">
        <Skeleton className="h-3 w-full max-w-md" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3.5 border-b border-slate-100 dark:border-surface-border/30 last:border-0">
          <Skeleton className="w-7 h-7 rounded-lg shrink-0" />
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-3.5 w-20 ml-auto" />
          <Skeleton className="h-3.5 w-16 hidden sm:block" />
          <Skeleton className="h-3.5 w-14 hidden md:block" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonWatchlist({ rows = 5 }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-surface-border/30">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex gap-2 mb-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-7 w-10 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-[350px] md:h-[400px] w-full rounded-xl" />
    </div>
  );
}
