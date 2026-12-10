"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";
import { signupSchema } from "@/validators/auth";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", description: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setFieldErrors({});

    const result = signupSchema.safeParse(form);
    if (!result.success) {
      setFieldErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: result.data.email,
        password: result.data.password,
        options: {
          data: {
            name: result.data.name,
            phone: result.data.phone,
            description: result.data.description ?? "",
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
      } else if (data.session) {
        router.replace("/dashboard");
        router.refresh();
      } else {
        setSuccessMessage("Check your email for a confirmation link to finish creating your account.");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full border border-forest/10" />
      <div className="grid w-full max-w-6xl overflow-hidden rounded-lg border border-ink bg-paper-elevated shadow-lift lg:grid-cols-[0.82fr_1.18fr]">
        <aside className="relative hidden min-h-[730px] flex-col justify-between overflow-hidden bg-ink p-10 text-paper-elevated lg:flex">
          <div aria-hidden="true" className="absolute -bottom-20 -left-24 h-80 w-80 rounded-full bg-terracotta/80" />
          <div aria-hidden="true" className="absolute -bottom-8 -left-12 h-56 w-56 rounded-full border border-paper-elevated/25" />
          <Link href="/" className="relative flex w-fit items-center gap-2.5 rounded-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded border border-paper-elevated bg-terracotta font-serif text-lg font-bold shadow-lift">E</span>
            <span className="font-serif text-xl font-semibold">EventDesk</span>
          </Link>
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sand">Make the gathering yours</p>
            <h2 className="mt-4 max-w-sm font-serif text-4xl font-semibold leading-tight">A little more time for the good part.</h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-paper-elevated/75">A welcoming page, simple sign-ups, and a guest list that stays close at hand.</p>
          </div>
          <div className="relative flex items-center gap-2 text-xs text-paper-elevated/70">
            <SparkleMark />
            Made for gatherings that matter
          </div>
        </aside>

        <section className="px-5 py-7 sm:px-9 sm:py-10 lg:px-12 lg:py-11">
          <Link href="/" className="inline-flex items-center gap-2 font-serif text-xl font-semibold lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded border border-ink bg-terracotta text-paper-elevated shadow-lift">E</span>
            EventDesk
          </Link>
          <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.18em] text-terracotta lg:mt-0">Start your event desk</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Create your organizer account</h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">Tell us a little about your organization. You can fill in the rest later.</p>

          <form className="mt-7 grid gap-x-4 gap-y-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <div className="sm:col-span-2">
              <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Organization name</label>
              <input
                id="name"
                name="name"
                autoComplete="organization"
                required
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                value={form.name}
                onChange={(event) => {
                  updateField(event);
                  setFieldErrors((current) => ({ ...current, name: "" }));
                }}
                className="h-11 w-full rounded border border-border-strong bg-paper px-3.5 text-sm transition-colors focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {fieldErrors.name && <p id="name-error" className="mt-1 text-xs text-danger">{fieldErrors.name}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                value={form.email}
                onChange={(event) => {
                  updateField(event);
                  setFieldErrors((current) => ({ ...current, email: "" }));
                }}
                className="h-11 w-full rounded border border-border-strong bg-paper px-3.5 text-sm transition-colors focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {fieldErrors.email && <p id="email-error" className="mt-1 text-xs text-danger">{fieldErrors.email}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold">Phone number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
                value={form.phone}
                onChange={(event) => {
                  updateField(event);
                  setFieldErrors((current) => ({ ...current, phone: "" }));
                }}
                className="h-11 w-full rounded border border-border-strong bg-paper px-3.5 text-sm transition-colors focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {fieldErrors.phone && <p id="phone-error" className="mt-1 text-xs text-danger">{fieldErrors.phone}</p>}
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "password-error" : "password-hint"}
                value={form.password}
                onChange={(event) => {
                  updateField(event);
                  setFieldErrors((current) => ({ ...current, password: "" }));
                }}
                className="h-11 w-full rounded border border-border-strong bg-paper px-3.5 text-sm transition-colors focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {fieldErrors.password
                ? <p id="password-error" className="mt-1 text-xs text-danger">{fieldErrors.password}</p>
                : <p id="password-hint" className="mt-1 text-[11px] leading-4 text-ink-muted">8+ characters, one uppercase letter and one number.</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">
                A few words about your organization <span className="font-normal text-ink-muted">(optional)</span>
              </label>
              <textarea
                id="description"
                name="description"
                rows={2}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={fieldErrors.description ? "description-error" : undefined}
                value={form.description}
                onChange={(event) => {
                  updateField(event);
                  setFieldErrors((current) => ({ ...current, description: "" }));
                }}
                className="w-full resize-y rounded border border-border-strong bg-paper px-3.5 py-2.5 text-sm transition-colors focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {fieldErrors.description && <p id="description-error" className="mt-1 text-xs text-danger">{fieldErrors.description}</p>}
            </div>
            {errorMessage && <p role="alert" className="rounded border border-danger/20 bg-danger-soft px-3 py-2.5 text-sm text-danger sm:col-span-2">{errorMessage}</p>}
            {successMessage && <p role="status" className="rounded border border-forest/20 bg-forest-soft px-3 py-2.5 text-sm text-forest sm:col-span-2">{successMessage}</p>}
            <div className="sm:col-span-2">
              <Button type="submit" className="h-12 w-full" loading={loading}>Create account</Button>
              <p className="mt-4 text-center text-sm text-ink-muted">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta">Log in</Link>
              </p>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

function SparkleMark() {
  return <span aria-hidden="true" className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-paper-elevated/30 text-[10px]">✦</span>;
}
