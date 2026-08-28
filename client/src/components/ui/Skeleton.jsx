import React from 'react';

/**
 * Shimmer Loading Skeleton Placeholder Primitives
 */
export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={`animate-pulse bg-slate-200/80 rounded-md ${className}`}
      {...props}
    />
  );
}

/**
 * Standard Card Skeleton Loader
 */
export function StandardCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm flex flex-col justify-between">
      <div className="space-y-3">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>

        {/* Title */}
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-2/3" />

        {/* Description Lines */}
        <div className="space-y-2 pt-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      </div>

      {/* Footer / Buttons */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

/**
 * Category Filter Skeleton
 */
export function CategoryFilterSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between py-1.5 px-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-8 rounded-full" />
        </div>
      ))}
    </div>
  );
}
