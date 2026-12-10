"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CalendarDays, MapPin, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";
import { toSlug } from "@/validators/common";
import { eventSchema } from "@/validators/events";

const initialForm = {
  title: "",
  category: "Conference",
  description: "",
  event_date: "",
  start_time: "10:00",
  end_time: "17:00",
  mode: "offline",
  venue: "",
  online_link: "",
  max_registrations: "",
};

function FieldError({ id, children }) {
  return children ? <p id={id} className="mt-1.5 text-xs text-danger">{children}</p> : null;
}

export default function NewEventPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setFieldErrors({});

    const result = eventSchema.safeParse(form);
    if (!result.success) {
      setFieldErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setErrorMessage("Your session has ended. Please log in again.");
        return;
      }

      const baseSlug = toSlug(result.data.title).slice(0, 60).replace(/-+$/, "") || "event";
      const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
      const { data, error, status } = await supabase.from("events").insert({
        ...result.data,
        org_id: user.id,
        slug,
        venue: result.data.mode === "offline" ? result.data.venue : "",
        online_link: result.data.mode === "online" && result.data.online_link ? result.data.online_link : null,
        status: "draft",
      }).select("id").single();

      if (error) {
        if (process.env.NODE_ENV === "development") {
          console.warn("Event creation failed:", JSON.stringify({
            status: status ?? null,
            code: error.code ?? null,
            message: error.message ?? null,
            details: error.details ?? null,
            hint: error.hint ?? null,
          }));
        }
        setErrorMessage("We couldn't save this event. Please check the details and try again.");
        return;
      }

      router.replace(`/dashboard/events/${data.id}`);
      router.refresh();
    } catch {
      setErrorMessage("We couldn't save this event right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to your event desk
      </Link>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <section className="rounded-md border border-border bg-paper-elevated p-5 shadow-editorial sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">A new gathering</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Create an event</h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">Start with the essentials. You can add tickets and registration questions next.</p>

          <form className="mt-7 space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="title" className="mb-1.5 block text-sm font-semibold">Event name</label>
              <input id="title" name="title" value={form.title} onChange={updateField} required aria-invalid={Boolean(fieldErrors.title)} aria-describedby={fieldErrors.title ? "title-error" : undefined} placeholder="e.g. Kshitij TechFest" className="h-12 w-full rounded border border-border-strong bg-paper px-3.5 text-sm transition-colors placeholder:text-ink-subtle focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
              <FieldError id="title-error">{fieldErrors.title}</FieldError>
            </div>

            <div>
              <label htmlFor="category" className="mb-1.5 block text-sm font-semibold">Event type</label>
              <select id="category" name="category" value={form.category} onChange={updateField} className="h-11 w-full rounded border border-border-strong bg-paper px-3.5 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20">
                {["Conference", "Workshop", "Community", "Music", "Arts & culture", "Other"].map((category) => <option key={category}>{category}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">A short introduction <span className="font-normal text-ink-muted">(optional)</span></label>
              <textarea id="description" name="description" rows={4} value={form.description} onChange={updateField} aria-invalid={Boolean(fieldErrors.description)} aria-describedby={fieldErrors.description ? "description-error" : undefined} placeholder="What should guests know about this event?" className="w-full resize-y rounded border border-border-strong bg-paper px-3.5 py-2.5 text-sm leading-6 transition-colors placeholder:text-ink-subtle focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
              <FieldError id="description-error">{fieldErrors.description}</FieldError>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="event_date" className="mb-1.5 block text-sm font-semibold">Date</label>
                <input id="event_date" name="event_date" type="date" value={form.event_date} onChange={updateField} required aria-invalid={Boolean(fieldErrors.event_date)} aria-describedby={fieldErrors.event_date ? "date-error" : undefined} className="h-11 w-full min-w-0 rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
                <FieldError id="date-error">{fieldErrors.event_date}</FieldError>
              </div>
              <div>
                <label htmlFor="max_registrations" className="mb-1.5 block text-sm font-semibold">Guest limit <span className="font-normal text-ink-muted">(optional)</span></label>
                <input id="max_registrations" name="max_registrations" type="number" min="1" inputMode="numeric" value={form.max_registrations} onChange={updateField} aria-invalid={Boolean(fieldErrors.max_registrations)} aria-describedby={fieldErrors.max_registrations ? "limit-error" : undefined} placeholder="No limit" className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm placeholder:text-ink-subtle focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
                <FieldError id="limit-error">{fieldErrors.max_registrations}</FieldError>
              </div>
              <div>
                <label htmlFor="start_time" className="mb-1.5 block text-sm font-semibold">Starts at</label>
                <input id="start_time" name="start_time" type="time" value={form.start_time} onChange={updateField} required aria-invalid={Boolean(fieldErrors.start_time)} aria-describedby={fieldErrors.start_time ? "start-error" : undefined} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
                <FieldError id="start-error">{fieldErrors.start_time}</FieldError>
              </div>
              <div>
                <label htmlFor="end_time" className="mb-1.5 block text-sm font-semibold">Ends at</label>
                <input id="end_time" name="end_time" type="time" value={form.end_time} onChange={updateField} required aria-invalid={Boolean(fieldErrors.end_time)} aria-describedby={fieldErrors.end_time ? "end-error" : undefined} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
                <FieldError id="end-error">{fieldErrors.end_time}</FieldError>
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Where will it happen?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { value: "offline", label: "In person", icon: MapPin },
                  { value: "online", label: "Online", icon: Video },
                ].map(({ value, label, icon: Icon }) => (
                  <label key={value} className={`flex cursor-pointer items-center gap-3 rounded border p-3 transition-all ${form.mode === value ? "border-ink bg-sand/60 shadow-editorial" : "border-border bg-paper hover:border-ink/35"}`}>
                    <input type="radio" name="mode" value={value} checked={form.mode === value} onChange={updateField} className="accent-terracotta" />
                    <Icon className="h-4 w-4 text-terracotta" />
                    <span className="text-sm font-medium">{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {form.mode === "offline" ? (
              <div>
                <label htmlFor="venue" className="mb-1.5 block text-sm font-semibold">Location</label>
                <input id="venue" name="venue" value={form.venue} onChange={updateField} required aria-invalid={Boolean(fieldErrors.venue)} aria-describedby={fieldErrors.venue ? "venue-error" : undefined} placeholder="Venue, city" className="h-11 w-full rounded border border-border-strong bg-paper px-3.5 text-sm placeholder:text-ink-subtle focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
                <FieldError id="venue-error">{fieldErrors.venue}</FieldError>
              </div>
            ) : (
              <div>
                <label htmlFor="online_link" className="mb-1.5 block text-sm font-semibold">Event link <span className="font-normal text-ink-muted">(optional)</span></label>
                <input id="online_link" name="online_link" type="url" value={form.online_link} onChange={updateField} placeholder="https://…" className="h-11 w-full rounded border border-border-strong bg-paper px-3.5 text-sm placeholder:text-ink-subtle focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
              </div>
            )}

            {errorMessage && <p role="alert" className="rounded border border-danger/20 bg-danger-soft px-3 py-2.5 text-sm text-danger">{errorMessage}</p>}
            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <Link href="/dashboard" className="inline-flex h-11 items-center justify-center rounded px-4 text-sm font-medium text-ink-muted transition-colors hover:bg-sand/60 hover:text-ink">Cancel</Link>
              <Button type="submit" loading={loading}>Save and continue</Button>
            </div>
          </form>
        </section>

        <aside className="hidden h-fit rounded-md border border-border bg-sand/45 p-5 lg:block">
          <span className="flex h-10 w-10 items-center justify-center rounded border border-ink/10 bg-paper-elevated text-terracotta"><CalendarDays className="h-5 w-5" /></span>
          <h2 className="mt-4 font-serif text-xl font-semibold">A good start</h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">Your event will begin as a draft. Add ticket types and sign-up questions, then publish when you’re ready to invite guests.</p>
          <div className="mt-5 space-y-3 border-t border-border pt-4 text-xs text-ink-muted">
            <p className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[10px] text-paper-elevated">1</span> Add the event details</p>
            <p className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-paper text-[10px]">2</span> Choose ticket types</p>
            <p className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-paper text-[10px]">3</span> Share it with your guests</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
