"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-terracotta/10 sm:h-96 sm:w-96" />
      <section aria-labelledby="error-title" className="w-full max-w-lg rounded-lg border border-ink bg-paper-elevated p-7 text-center shadow-lift sm:p-10">
        <Link href="/" aria-label="EventDesk home" className="mx-auto flex w-fit items-center gap-2 font-serif text-lg font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded border border-ink bg-terracotta text-paper-elevated shadow-lift">E</span>
          EventDesk
        </Link>
        <span className="mt-9 inline-flex rounded-full border border-danger/20 bg-danger-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-danger">A little pause</span>
        <h1 id="error-title" className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">We hit a snag.</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink-muted">We couldn&apos;t load this page just now. Your work is safe—please try again.</p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={reset}>Try again</Button>
          <Link href="/" className="inline-flex h-10 items-center justify-center rounded px-4 text-sm font-semibold text-ink-muted transition-colors hover:bg-sand/60 hover:text-ink">Back to EventDesk</Link>
        </div>
      </section>
    </main>
  );
}
