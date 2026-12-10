export default function PublicEventLoading() {
  return (
    <main aria-label="Loading event page" aria-busy="true" className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6">
      <div className="h-10 w-36 rounded bg-sand" />
      <div className="mt-6 h-[380px] rounded-lg border border-border bg-paper-elevated sm:h-[440px]" />
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((item) => <div key={item} className="h-20 rounded border border-border bg-paper-elevated" />)}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="h-80 rounded border border-border bg-paper-elevated" />
        <div className="h-96 rounded border border-border bg-paper-elevated" />
      </div>
    </main>
  );
}
