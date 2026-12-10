export default function DashboardLoading() {
  return (
    <main aria-label="Loading event desk" aria-busy="true" className="animate-pulse space-y-8">
      <div className="border-b border-border pb-6">
        <div className="h-3 w-28 rounded bg-sand" />
        <div className="mt-3 h-10 w-64 max-w-full rounded bg-sand" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-sand/70" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => <div key={item} className="h-32 rounded border border-border bg-paper-elevated" />)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {[1, 2, 3, 4].map((item) => <div key={item} className="h-52 rounded border border-border bg-paper-elevated" />)}
      </div>
    </main>
  );
}
