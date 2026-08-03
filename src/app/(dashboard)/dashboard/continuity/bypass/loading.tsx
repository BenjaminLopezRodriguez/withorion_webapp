import { Skeleton } from "@/components/ui/skeleton";

function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="bg-surface rounded-surface space-y-3 p-5 shadow-xs">
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-full" />
      ))}
    </div>
  );
}

function SectionSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      {children}
    </section>
  );
}

export default function BypassLoading() {
  return (
    <div className="space-y-10" aria-busy>
      <span className="sr-only">Loading the bypass case</span>

      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-[36rem] max-w-full" />
      </div>

      <Skeleton className="rounded-inset h-13 w-96 max-w-full" />

      <div className="bg-surface rounded-workspace grid gap-8 p-6 shadow-sm sm:p-8 lg:grid-cols-5 lg:gap-12">
        <div className="space-y-4 lg:col-span-3">
          <Skeleton className="rounded-chip h-6 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="rounded-control h-11 w-56" />
        </div>
        <div className="rounded-inset bg-surface-muted space-y-4 p-5 lg:col-span-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </div>
      </div>

      <SectionSkeleton>
        <TableSkeleton rows={5} />
      </SectionSkeleton>
      <SectionSkeleton>
        <TableSkeleton rows={3} />
      </SectionSkeleton>
      <SectionSkeleton>
        <TableSkeleton rows={6} />
      </SectionSkeleton>
      <SectionSkeleton>
        <TableSkeleton rows={4} />
      </SectionSkeleton>
    </div>
  );
}
