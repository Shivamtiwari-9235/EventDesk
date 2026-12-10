"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";
import { eventSchema } from "@/validators/events";

function initialValues(event) {
  return {
    title: event.title || "",
    category: event.category || "Conference",
    description: event.description || "",
    event_date: event.event_date || "",
    start_time: event.start_time?.slice(0, 5) || "10:00",
    end_time: event.end_time?.slice(0, 5) || "17:00",
    mode: event.mode || "offline",
    venue: event.venue || "",
    online_link: event.online_link || "",
    max_registrations: event.max_registrations?.toString() || "",
  };
}

export default function EventDetailsEditor({ event }) {
  const router = useRouter();
  const [form, setForm] = useState(() => initialValues(event));
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setSuccessMessage("");
  }

  async function handleSubmit(eventObject) {
    eventObject.preventDefault();
    setFieldErrors({});
    setErrorMessage("");
    setSuccessMessage("");

    const result = eventSchema.safeParse(form);
    if (!result.success) {
      setFieldErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }

    setLoading(true);
    try {
      const details = result.data;
      const supabase = createClient();
      const { error } = await supabase.from("events").update({
        title: details.title,
        category: details.category,
        description: details.description,
        event_date: details.event_date,
        start_time: details.start_time,
        end_time: details.end_time,
        mode: details.mode,
        venue: details.mode === "offline" ? details.venue : "",
        online_link: details.mode === "online" && details.online_link ? details.online_link : null,
        max_registrations: details.max_registrations,
      }).eq("id", event.id);

      if (error) {
        setErrorMessage("We couldn't save your changes. Please try again.");
        return;
      }
      setSuccessMessage("Your event details are saved.");
      router.refresh();
    } catch {
      setErrorMessage("We couldn't save your changes right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="event-title" className="mb-1.5 block text-sm font-semibold">Event name</label>
        <input id="event-title" name="title" value={form.title} onChange={updateField} aria-invalid={Boolean(fieldErrors.title)} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
        {fieldErrors.title && <p className="mt-1 text-xs text-danger">{fieldErrors.title}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="event-category" className="mb-1.5 block text-sm font-semibold">Event type</label>
          <select id="event-category" name="category" value={form.category} onChange={updateField} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20">
            {["Conference", "Workshop", "Community", "Music", "Arts & culture", "Other"].map((item) => <option key={item}>{item}</option>)}
            {!["Conference", "Workshop", "Community", "Music", "Arts & culture", "Other"].includes(form.category) && <option>{form.category}</option>}
          </select>
        </div>
        <div>
          <label htmlFor="event-date" className="mb-1.5 block text-sm font-semibold">Date</label>
          <input id="event-date" name="event_date" type="date" value={form.event_date} onChange={updateField} aria-invalid={Boolean(fieldErrors.event_date)} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
          {fieldErrors.event_date && <p className="mt-1 text-xs text-danger">{fieldErrors.event_date}</p>}
        </div>
        <div>
          <label htmlFor="start-time" className="mb-1.5 block text-sm font-semibold">Starts at</label>
          <input id="start-time" name="start_time" type="time" value={form.start_time} onChange={updateField} aria-invalid={Boolean(fieldErrors.start_time)} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
          {fieldErrors.start_time && <p className="mt-1 text-xs text-danger">{fieldErrors.start_time}</p>}
        </div>
        <div>
          <label htmlFor="end-time" className="mb-1.5 block text-sm font-semibold">Ends at</label>
          <input id="end-time" name="end_time" type="time" value={form.end_time} onChange={updateField} aria-invalid={Boolean(fieldErrors.end_time)} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
          {fieldErrors.end_time && <p className="mt-1 text-xs text-danger">{fieldErrors.end_time}</p>}
        </div>
      </div>
      <div>
        <span className="mb-2 block text-sm font-semibold">Format</span>
        <div className="flex flex-wrap gap-3">
          {[["offline", "In person"], ["online", "Online"]].map(([value, label]) => (
            <label key={value} className="inline-flex items-center gap-2 rounded border border-border bg-paper px-3 py-2 text-sm transition-colors hover:bg-sand/50">
              <input type="radio" name="mode" value={value} checked={form.mode === value} onChange={updateField} className="accent-terracotta" />{label}
            </label>
          ))}
        </div>
      </div>
      {form.mode === "offline" ? (
        <div>
          <label htmlFor="event-venue" className="mb-1.5 block text-sm font-semibold">Location</label>
          <input id="event-venue" name="venue" value={form.venue} onChange={updateField} aria-invalid={Boolean(fieldErrors.venue)} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
          {fieldErrors.venue && <p className="mt-1 text-xs text-danger">{fieldErrors.venue}</p>}
        </div>
      ) : (
        <div>
          <label htmlFor="event-link" className="mb-1.5 block text-sm font-semibold">Event link</label>
          <input id="event-link" name="online_link" type="url" value={form.online_link} onChange={updateField} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
        </div>
      )}
      <div>
        <label htmlFor="event-description" className="mb-1.5 block text-sm font-semibold">Introduction</label>
        <textarea id="event-description" name="description" rows={4} value={form.description} onChange={updateField} aria-invalid={Boolean(fieldErrors.description)} className="w-full resize-y rounded border border-border-strong bg-paper px-3 py-2.5 text-sm leading-6 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
        {fieldErrors.description && <p className="mt-1 text-xs text-danger">{fieldErrors.description}</p>}
      </div>
      <div>
        <label htmlFor="event-capacity" className="mb-1.5 block text-sm font-semibold">Guest limit <span className="font-normal text-ink-muted">(optional)</span></label>
        <input id="event-capacity" name="max_registrations" type="number" min="1" value={form.max_registrations} onChange={updateField} placeholder="No limit" aria-invalid={Boolean(fieldErrors.max_registrations)} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20 sm:max-w-xs" />
        {fieldErrors.max_registrations && <p className="mt-1 text-xs text-danger">{fieldErrors.max_registrations}</p>}
      </div>
      {errorMessage && <p role="alert" className="rounded border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded border border-forest/20 bg-forest-soft px-3 py-2 text-sm text-forest">{successMessage}</p>}
      <Button type="submit" loading={loading}>Save event details</Button>
    </form>
  );
}
