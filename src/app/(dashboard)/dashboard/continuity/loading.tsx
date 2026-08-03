import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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

function CardSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <Card>
      <CardContent className="space-y-3 px-5">
        <Skeleton className="h-4 w-32" />
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className="h-3.5 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

export default function ContinuityLoading() {
  return (
    <div className="space-y-8" aria-busy>
      <span className="sr-only">Loading the continuity plan</span>

      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <SectionSkeleton>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="shadow-xs lg:col-span-2">
            <CardContent className="space-y-6 px-6">
              <Skeleton className="h-14 w-40" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-1.5 w-full" />
                </div>
              ))}
            </CardContent>
          </Card>
          <CardSkeleton lines={8} />
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} lines={5} />
          ))}
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="shadow-xs lg:col-span-3">
            <CardContent className="space-y-4 px-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </CardContent>
          </Card>
          <div className="space-y-3 lg:col-span-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} lines={2} />
            ))}
          </div>
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <Card>
          <CardContent className="space-y-3 px-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </CardContent>
        </Card>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} lines={3} />
          ))}
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <CardSkeleton lines={7} />
      </SectionSkeleton>
    </div>
  );
}
