"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";
import { loginSchema } from "@/validators/auth";

function getNextPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
    ? next
    : "/dashboard";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setFieldErrors({});

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setFieldErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword(result.data);
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.replace(getNextPath());
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full border border-terracotta/10 sm:h-96 sm:w-96" />
      <div className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-ink bg-paper-elevated shadow-lift lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden min-h-[580px] flex-col justify-between overflow-hidden bg-forest p-10 text-paper-elevated lg:flex">
          <div aria-hidden="true" className="absolute -bottom-20 -right-24 h-80 w-80 rounded-full border border-paper-elevated/15" />
          <div aria-hidden="true" className="absolute -bottom-8 -right-12 h-56 w-56 rounded-full border border-paper-elevated/15" />
          <Link href="/" className="relative flex w-fit items-center gap-2.5 rounded-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded border border-paper-elevated bg-terracotta font-serif text-lg font-bold shadow-lift">E</span>
            <span className="font-serif text-xl font-semibold">EventDesk</span>
          </Link>
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper-elevated/65">A good gathering starts here</p>
            <p className="mt-4 max-w-sm font-serif text-4xl font-semibold leading-tight">Bring your people together, beautifully.</p>
          </div>
          <p className="relative text-xs text-paper-elevated/65">Your events, invitations, and guest list in one calm place.</p>
        </aside>

        <section className="px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <Link href="/" className="inline-flex items-center gap-2 font-serif text-xl font-semibold lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded border border-ink bg-terracotta text-paper-elevated shadow-lift">E</span>
            EventDesk
          </Link>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-terracotta lg:mt-0">Organizer desk</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back</h1>
          <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">Log in to keep your next event moving.</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setFieldErrors((current) => ({ ...current, email: "" }));
                }}
                className="h-12 w-full rounded border border-border-strong bg-paper px-3.5 text-sm transition-colors placeholder:text-ink-subtle focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {fieldErrors.email && <p id="email-error" className="mt-1.5 text-xs text-danger">{fieldErrors.email}</p>}
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-semibold">Password</label>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "password-error" : undefined}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFieldErrors((current) => ({ ...current, password: "" }));
                }}
                className="h-12 w-full rounded border border-border-strong bg-paper px-3.5 text-sm transition-colors placeholder:text-ink-subtle focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {fieldErrors.password && <p id="password-error" className="mt-1.5 text-xs text-danger">{fieldErrors.password}</p>}
            </div>
            {errorMessage && <p role="alert" className="rounded border border-danger/20 bg-danger-soft px-3 py-2.5 text-sm text-danger">{errorMessage}</p>}
            <Button type="submit" className="h-12 w-full" loading={loading}>Log in</Button>
          </form>

          <p className="mt-7 border-t border-border pt-5 text-center text-sm text-ink-muted">
            New to EventDesk?{" "}
            <Link href="/signup" className="font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta">Create an account</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
