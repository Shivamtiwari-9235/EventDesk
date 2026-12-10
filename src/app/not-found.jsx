import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full border border-forest/10 sm:h-96 sm:w-96" />
      <section className="w-full max-w-lg rounded-lg border border-ink bg-paper-elevated p-7 text-center shadow-lift sm:p-10">
        <Link href="/" aria-label="EventDesk home" className="mx-auto flex w-fit items-center gap-2 font-serif text-lg font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded border border-ink bg-terracotta text-paper-elevated shadow-lift">E</span>
          EventDesk
        </Link>
        <span className="mt-9 inline-flex rounded-full border border-terracotta/20 bg-terracotta-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">404 · off the map</span>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">This page took a detour.</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink-muted">The page you’re looking for isn’t here. Let’s get you back to your next good gathering.</p>
        <Link href="/" className="mt-7 inline-flex h-11 items-center justify-center rounded border border-ink bg-terracotta px-5 text-sm font-semibold text-paper-elevated shadow-lift transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracotta-hover active:translate-y-px active:shadow-none">
          Return to EventDesk
        </Link>
      </section>
    </main>
  );
}
