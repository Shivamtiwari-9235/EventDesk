export default function EventManagementLoading() {
  return (
    <main aria-label="Loading event details" aria-busy="true" className="animate-pulse space-y-6">
      <div className="h-5 w-32 rounded bg-sand" />
      <div className="h-40 rounded-md border border-border bg-paper-elevated" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => <div key={item} className="h-28 rounded border border-border bg-paper-elevated" />)}
      </div>
      <div className="h-80 rounded-md border border-border bg-paper-elevated" />
    </main>
  );
}
