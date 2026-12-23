function LoadingBlock({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-muted/80 ${className}`} />;
}

export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading DoomMart" className="mx-auto min-h-[65svh] w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <LoadingBlock className="h-3 w-28" />
          <LoadingBlock className="h-9 w-64 max-w-[75vw]" />
          <LoadingBlock className="h-4 w-80 max-w-[85vw]" />
        </div>
        <LoadingBlock className="h-11 w-36" />
      </div>
      <div className="mb-8 flex gap-3 overflow-hidden border-b border-border pb-4">
        <LoadingBlock className="h-9 w-24 shrink-0 rounded-full" />
        <LoadingBlock className="h-9 w-28 shrink-0 rounded-full" />
        <LoadingBlock className="h-9 w-20 shrink-0 rounded-full" />
        <LoadingBlock className="h-9 w-24 shrink-0 rounded-full" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <article key={index} className="overflow-hidden rounded-xl border border-border bg-card p-3">
            <LoadingBlock className="aspect-[4/3] w-full rounded-lg" />
            <div className="space-y-3 px-1 pt-4">
              <LoadingBlock className="h-3 w-20" />
              <LoadingBlock className="h-5 w-4/5" />
              <LoadingBlock className="h-4 w-full" />
              <div className="flex items-center justify-between pt-2">
                <LoadingBlock className="h-5 w-16" />
                <LoadingBlock className="size-8 rounded-full" />
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-muted-foreground">Finding the good stuff…</p>
    </main>
  );
}
