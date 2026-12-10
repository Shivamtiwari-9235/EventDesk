"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";
import { eventSectionSchema } from "@/validators/events";

const sectionTypes = [
  ["about", "About"],
  ["schedule", "Schedule"],
  ["speakers", "Speakers"],
  ["sponsors", "Sponsors"],
  ["venue", "Venue"],
  ["faqs", "Questions"],
  ["contact", "Contact"],
  ["highlights", "Highlights"],
  ["custom", "Custom"],
];

function sectionText(section) {
  const content = section.content || {};
  return typeof content.text === "string" ? content.text : typeof content.body === "string" ? content.body : "";
}

export default function EventSectionsManager({ eventId, sections }) {
  const router = useRouter();
  const [values, setValues] = useState(() => Object.fromEntries(sections.map((section) => [section.id, {
    title: section.title,
    text: sectionText(section),
  }])));
  const [newSection, setNewSection] = useState({ title: "", type: "about", text: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setValues((current) => {
      const next = { ...current };
      sections.forEach((section) => {
        if (!next[section.id]) next[section.id] = { title: section.title, text: sectionText(section) };
      });
      return next;
    });
  }, [sections]);

  async function saveSection(event, section) {
    event.preventDefault();
    setMessage("");
    setErrors({});
    const result = eventSectionSchema.safeParse({ ...values[section.id], type: section.type });
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [`${section.id}:${issue.path[0]}`, issue.message])));
      return;
    }

    setSavingId(section.id);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("event_sections").update({
        title: result.data.title,
        content: { text: result.data.text },
      }).eq("id", section.id).eq("event_id", eventId);
      if (error) {
        setMessage("We couldn't save that section. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("We couldn't save that section right now. Please try again.");
    } finally {
      setSavingId("");
    }
  }

  async function toggleVisibility(section) {
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.from("event_sections")
        .update({ is_visible: !section.is_visible })
        .eq("id", section.id)
        .eq("event_id", eventId);
      if (error) {
        setMessage("We couldn't change that section's visibility. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("We couldn't change that section's visibility right now. Please try again.");
    }
  }

  async function addSection(event) {
    event.preventDefault();
    setMessage("");
    setErrors({});
    const result = eventSectionSchema.safeParse(newSection);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }
    setAdding(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("event_sections").insert({
        event_id: eventId,
        title: result.data.title,
        type: result.data.type,
        content: { text: result.data.text },
        position: sections.length,
      });
      if (error) {
        setMessage("We couldn't add that section. Please try again.");
        return;
      }
      setNewSection({ title: "", type: "about", text: "" });
      router.refresh();
    } catch {
      setMessage("We couldn't add that section right now. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="mt-7 border-t border-border pt-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">The event page</p>
        <h3 className="mt-1 font-serif text-xl font-semibold">Page sections</h3>
        <p className="mt-1 text-sm text-ink-muted">Shape the story guests see when they visit your event.</p>
      </div>
      {sections.length ? (
        <div className="mt-4 space-y-3">
          {sections.map((section) => (
            <form key={section.id} onSubmit={(event) => saveSection(event, section)} className="rounded border border-border bg-paper p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-border bg-paper-elevated px-2.5 py-1 text-[10px] font-medium capitalize text-ink-muted">{section.type}</span>
                <button type="button" onClick={() => toggleVisibility(section)} aria-pressed={section.is_visible} className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-sand/60 hover:text-ink">
                  {section.is_visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {section.is_visible ? "Visible" : "Hidden"}
                </button>
              </div>
              <label htmlFor={`section-title-${section.id}`} className="mb-1 block text-xs font-semibold">Section title</label>
              <input
                id={`section-title-${section.id}`}
                value={values[section.id]?.title || ""}
                onChange={(event) => setValues((current) => ({ ...current, [section.id]: { ...current[section.id], title: event.target.value } }))}
                aria-invalid={Boolean(errors[`${section.id}:title`])}
                className="h-10 w-full rounded border border-border-strong bg-paper-elevated px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {errors[`${section.id}:title`] && <p className="mt-1 text-xs text-danger">{errors[`${section.id}:title`]}</p>}
              <label htmlFor={`section-text-${section.id}`} className="mb-1 mt-3 block text-xs font-semibold">What guests should know</label>
              <textarea
                id={`section-text-${section.id}`}
                rows={3}
                value={values[section.id]?.text || ""}
                onChange={(event) => setValues((current) => ({ ...current, [section.id]: { ...current[section.id], text: event.target.value } }))}
                aria-invalid={Boolean(errors[`${section.id}:text`])}
                className="w-full resize-y rounded border border-border-strong bg-paper-elevated px-3 py-2 text-sm leading-6 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
              {errors[`${section.id}:text`] && <p className="mt-1 text-xs text-danger">{errors[`${section.id}:text`]}</p>}
              <div className="mt-3"><Button type="submit" variant="outline" size="sm" loading={savingId === section.id}>Save section</Button></div>
            </form>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded border border-dashed border-border-strong px-4 py-4 text-sm text-ink-muted">Add a section to give guests more context about your event.</p>
      )}

      <form onSubmit={addSection} className="mt-4 grid gap-3 rounded border border-dashed border-border-strong bg-paper/70 p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="new-section-type" className="mb-1 block text-xs font-semibold">Section type</label>
          <select id="new-section-type" value={newSection.type} onChange={(event) => setNewSection((current) => ({ ...current, type: event.target.value }))} className="h-10 w-full rounded border border-border-strong bg-paper-elevated px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20">
            {sectionTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="new-section-title" className="mb-1 block text-xs font-semibold">Section title</label>
          <input id="new-section-title" value={newSection.title} onChange={(event) => setNewSection((current) => ({ ...current, title: event.target.value }))} aria-invalid={Boolean(errors.title)} className="h-10 w-full rounded border border-border-strong bg-paper-elevated px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
          {errors.title && <p className="mt-1 text-xs text-danger">{errors.title}</p>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="new-section-text" className="mb-1 block text-xs font-semibold">What guests should know <span className="font-normal text-ink-muted">(optional)</span></label>
          <textarea id="new-section-text" rows={3} value={newSection.text} onChange={(event) => setNewSection((current) => ({ ...current, text: event.target.value }))} aria-invalid={Boolean(errors.text)} className="w-full resize-y rounded border border-border-strong bg-paper-elevated px-3 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
          {errors.text && <p className="mt-1 text-xs text-danger">{errors.text}</p>}
        </div>
        <div className="sm:col-span-2"><Button type="submit" variant="outline" size="sm" loading={adding}><Plus className="h-3.5 w-3.5" /> Add page section</Button></div>
      </form>
      {message && <p role="alert" className="mt-3 rounded border border-danger/20 bg-danger-soft px-3 py-2 text-xs text-danger">{message}</p>}
    </section>
  );
}
