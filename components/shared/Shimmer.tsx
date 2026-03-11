interface ShimmerProps {
  className?: string;
  rounded?: string;
}

export function Shimmer({ className = '', rounded = 'rounded-2xl' }: ShimmerProps) {
  return (
    <div className={`shimmer ${rounded} ${className}`} />
  );
}

export function ExerciseCardShimmer() {
  return (
    <div className="bg-surface rounded-2xl p-4 shadow-card">
      <div className="flex items-start gap-3">
        <Shimmer className="w-10 h-10 flex-shrink-0" rounded="rounded-xl" />
        <div className="flex-1 space-y-2">
          <Shimmer className="h-4 w-32" rounded="rounded-full" />
          <Shimmer className="h-3 w-20" rounded="rounded-full" />
        </div>
        <Shimmer className="h-6 w-16" rounded="rounded-full" />
      </div>
    </div>
  );
}

export function ResultSheetShimmer() {
  return (
    <div className="space-y-4 p-6">
      <Shimmer className="h-5 w-40" rounded="rounded-full" />
      <Shimmer className="h-12 w-full" rounded="rounded-xl" />
      <div className="flex gap-3">
        <Shimmer className="h-10 flex-1" rounded="rounded-xl" />
        <Shimmer className="h-10 flex-1" rounded="rounded-xl" />
      </div>
      <Shimmer className="h-12 w-full" rounded="rounded-xl" />
    </div>
  );
}
