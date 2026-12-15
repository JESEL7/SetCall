export function SkeletonBox({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/80 dark:bg-white/10 ${className}`}
      aria-hidden="true"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading dashboard">
      {/* Greeting + Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <SkeletonBox className="h-7 w-56 rounded-lg" />
          <SkeletonBox className="h-3.5 w-72 rounded-md" />
        </div>
        <div className="flex gap-2.5">
          <SkeletonBox className="h-9 w-32 rounded-full" />
          <SkeletonBox className="h-9 w-32 rounded-full" />
          <SkeletonBox className="h-9 w-36 rounded-full" />
        </div>
      </div>

      {/* Hero + 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-[20px] border border-slate-200/70 bg-white p-6 lg:col-span-7">
          <SkeletonBox className="h-3.5 w-36 rounded-md" />
          <SkeletonBox className="mt-3 h-8 w-52 rounded-lg" />
          <div className="mt-6 flex gap-5">
            <SkeletonBox className="h-4 w-28 rounded-md" />
            <SkeletonBox className="h-4 w-32 rounded-md" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5"
            >
              <SkeletonBox className="h-5 w-5 rounded-md" />
              <SkeletonBox className="mt-3 h-7 w-10 rounded-md" />
              <SkeletonBox className="mt-1.5 h-3 w-12 rounded-md" />
            </div>
          ))}
        </div>
      </div>

      {/* Schedule + Scenes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[0, 1].map((card) => (
          <div
            key={card}
            className="rounded-[20px] border border-slate-200/70 bg-white p-6"
          >
            <SkeletonBox className="h-4 w-36 rounded-md" />
            <div className="mt-5 space-y-4">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex items-center gap-3.5">
                  <SkeletonBox className="h-9 w-9 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-1.5">
                    <SkeletonBox className="h-3.5 w-3/4 rounded-md" />
                    <SkeletonBox className="h-3 w-1/2 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Table Skeleton */}
      <div className="rounded-[20px] border border-slate-200/70 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <SkeletonBox className="h-9 w-44 rounded-full" />
          <SkeletonBox className="h-8 w-52 rounded-full" />
        </div>
        <div className="mt-5 space-y-3">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 py-1">
              <div className="flex items-center gap-3">
                <SkeletonBox className="h-8 w-8 rounded-full" />
                <SkeletonBox className="h-3.5 w-32 rounded-md" />
              </div>
              <SkeletonBox className="h-3.5 w-24 rounded-md" />
              <SkeletonBox className="h-3.5 w-16 rounded-md" />
              <SkeletonBox className="h-3.5 w-20 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MemberListSkeleton() {
  return (
    <div className="space-y-2.5" aria-label="Loading members">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5"
        >
          <div className="flex items-center gap-3.5">
            <SkeletonBox className="h-10 w-10 rounded-xl" />
            <div className="space-y-1.5">
              <SkeletonBox className="h-3.5 w-28 rounded-md" />
              <SkeletonBox className="h-3 w-20 rounded-md" />
            </div>
          </div>
          <SkeletonBox className="h-5 w-5 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ScheduleSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading schedule">
      <div className="rounded-[24px] border border-slate-200/70 bg-white p-6">
        <div className="flex items-center gap-3.5">
          <SkeletonBox className="h-12 w-12 rounded-2xl" />
          <div className="space-y-2">
            <SkeletonBox className="h-5 w-40 rounded-md" />
            <SkeletonBox className="h-3 w-24 rounded-md" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SkeletonBox className="h-24 rounded-2xl" />
          <SkeletonBox className="h-24 rounded-2xl" />
        </div>
      </div>

      {[0, 1].map((card) => (
        <div
          key={card}
          className="rounded-[22px] border border-slate-200/70 bg-white p-6"
        >
          <SkeletonBox className="h-4 w-36 rounded-md" />
          <div className="mt-5 space-y-3.5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3.5">
                <SkeletonBox className="h-8 w-14 rounded-lg" />
                <SkeletonBox className="h-3.5 flex-1 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CompleteCallSheetSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading call sheet">
      <div className="rounded-[24px] border border-slate-200/70 bg-white p-6">
        <SkeletonBox className="h-3.5 w-36 rounded-md" />
        <SkeletonBox className="mt-3 h-8 w-56 rounded-lg" />
        <div className="mt-5 flex gap-4">
          <SkeletonBox className="h-3.5 w-28 rounded-md" />
          <SkeletonBox className="h-3.5 w-32 rounded-md" />
          <SkeletonBox className="h-3.5 w-32 rounded-md" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {[0, 1, 2, 3].map((card) => (
          <div
            key={card}
            className="rounded-[22px] border border-slate-200/70 bg-white p-5"
          >
            <SkeletonBox className="h-4 w-32 rounded-md" />
            <div className="mt-4 space-y-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center justify-between gap-3">
                  <SkeletonBox className="h-3.5 w-2/3 rounded-md" />
                  <SkeletonBox className="h-3.5 w-14 rounded-md" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
