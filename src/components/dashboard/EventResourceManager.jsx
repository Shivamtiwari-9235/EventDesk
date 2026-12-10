"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Ticket } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";
import { toSlug } from "@/validators/common";
import { formFieldSchema, ticketCategorySchema } from "@/validators/events";

const fieldTypes = [
  ["text", "Short answer"],
  ["textarea", "Long answer"],
  ["email", "Email address"],
  ["phone", "Phone number"],
  ["number", "Number"],
  ["select", "Choose from a list"],
  ["radio", "Choose one"],
  ["checkbox", "Checkbox"],
  ["date", "Date"],
];

export default function EventResourceManager({ eventId, tickets, fields }) {
  const router = useRouter();
  const [ticketForm, setTicketForm] = useState({ name: "", description: "", quantity: "" });
  const [fieldForm, setFieldForm] = useState({ label: "", type: "text", is_required: false, options: "" });
  const [ticketErrors, setTicketErrors] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState("");
  const [savingTicket, setSavingTicket] = useState(false);
  const [savingField, setSavingField] = useState(false);

  async function addTicket(event) {
    event.preventDefault();
    setMessage("");
    setTicketErrors({});
    const result = ticketCategorySchema.safeParse(ticketForm);
    if (!result.success) {
      setTicketErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }
    setSavingTicket(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("ticket_categories").insert({
        event_id: eventId,
        name: result.data.name,
        description: result.data.description,
        quantity: result.data.quantity,
        position: tickets.length,
      });
      if (error) {
        setMessage("We couldn't add that ticket type. Check that its name is unique and try again.");
        return;
      }
      setTicketForm({ name: "", description: "", quantity: "" });
      router.refresh();
    } catch {
      setMessage("We couldn't add that ticket type right now. Please try again.");
    } finally {
      setSavingTicket(false);
    }
  }

  async function addField(event) {
    event.preventDefault();
    setMessage("");
    setFieldErrors({});
    const fieldKey = toSlug(fieldForm.label).replace(/-/g, "_");
    const result = formFieldSchema.safeParse({
      label: fieldForm.label,
      field_key: fieldKey,
      type: fieldForm.type,
      is_required: fieldForm.is_required,
    });
    if (!result.success) {
      setFieldErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }
    const options = ["select", "radio", "checkbox"].includes(result.data.type)
      ? fieldForm.options.split(",").map((option) => option.trim()).filter(Boolean)
      : [];
    if (["select", "radio"].includes(result.data.type) && options.length < 2) {
      setFieldErrors({ options: "Add at least two choices, separated by commas." });
      return;
    }

    setSavingField(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("form_fields").insert({
        event_id: eventId,
        ...result.data,
        options,
        position: fields.length,
      });
      if (error) {
        setMessage("We couldn't add that question. Its label may already be in use.");
        return;
      }
      setFieldForm({ label: "", type: "text", is_required: false, options: "" });
      router.refresh();
    } catch {
      setMessage("We couldn't add that question right now. Please try again.");
    } finally {
      setSavingField(false);
    }
  }

  return (
    <div className="space-y-8">
      <section id="tickets" className="scroll-mt-28 rounded-md border border-border bg-paper-elevated p-4 shadow-editorial sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-border bg-sand/60 text-terracotta"><Ticket className="h-4 w-4" /></span>
          <div>
            <h2 className="font-serif text-xl font-semibold">Ticket types</h2>
            <p className="mt-1 text-sm text-ink-muted">Set the places guests can reserve for this event.</p>
          </div>
        </div>
        {tickets.length ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {tickets.map((ticket) => {
              const progress = ticket.quantity ? Math.min(100, Math.round((ticket.registered_count / ticket.quantity) * 100)) : 0;
              return (
                <article key={ticket.id} className="rounded border border-border bg-paper p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-editorial">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">{ticket.name}</h3>
                      {ticket.description && <p className="mt-1 text-xs leading-5 text-ink-muted">{ticket.description}</p>}
                    </div>
                    <span className="shrink-0 rounded bg-sand px-2 py-1 font-mono text-xs tabular-nums">{ticket.quantity - ticket.registered_count} left</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px] text-ink-muted">
                    <span>{ticket.registered_count} reserved</span><span>{ticket.quantity} places</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand">
                    <div className="h-full rounded-full bg-forest transition-[width] duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-5 rounded border border-dashed border-border-strong px-4 py-5 text-sm text-ink-muted">No ticket types yet. Add one to start welcoming guests.</p>
        )}
        <form onSubmit={addTicket} className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-[1fr_150px]">
          <div>
            <label htmlFor="ticket-name" className="mb-1 block text-xs font-semibold">Ticket name</label>
            <input id="ticket-name" value={ticketForm.name} onChange={(event) => setTicketForm((current) => ({ ...current, name: event.target.value }))} placeholder="General admission" className="h-10 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
            {ticketErrors.name && <p className="mt-1 text-xs text-danger">{ticketErrors.name}</p>}
          </div>
          <div>
            <label htmlFor="ticket-quantity" className="mb-1 block text-xs font-semibold">Number of places</label>
            <input id="ticket-quantity" type="number" min="1" inputMode="numeric" value={ticketForm.quantity} onChange={(event) => setTicketForm((current) => ({ ...current, quantity: event.target.value }))} placeholder="100" className="h-10 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
            {ticketErrors.quantity && <p className="mt-1 text-xs text-danger">{ticketErrors.quantity}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ticket-description" className="mb-1 block text-xs font-semibold">Short note <span className="font-normal text-ink-muted">(optional)</span></label>
            <input id="ticket-description" value={ticketForm.description} onChange={(event) => setTicketForm((current) => ({ ...current, description: event.target.value }))} placeholder="What this ticket includes" className="h-10 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
            {ticketErrors.description && <p className="mt-1 text-xs text-danger">{ticketErrors.description}</p>}
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="outline" size="sm" loading={savingTicket}><Plus className="h-3.5 w-3.5" /> Add ticket type</Button>
          </div>
        </form>
      </section>

      <section id="form" className="scroll-mt-28 rounded-md border border-border bg-paper-elevated p-4 shadow-editorial sm:p-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Guest details</p>
          <h2 className="mt-1 font-serif text-xl font-semibold">Sign-up questions</h2>
          <p className="mt-1 text-sm text-ink-muted">Choose what you need to know from each guest.</p>
        </div>
        <div className="mt-5 divide-y divide-border rounded border border-border">
          {fields.length ? fields.map((field) => (
            <div key={field.id} className="flex flex-wrap items-center justify-between gap-2 bg-paper px-3 py-3 even:bg-sand/20">
              <div>
                <p className="text-sm font-medium">{field.label}</p>
                <p className="mt-0.5 text-[11px] capitalize text-ink-muted">{field.type.replace("_", " ")}{field.is_required ? " · Required" : " · Optional"}</p>
              </div>
              <span className="rounded border border-border bg-paper-elevated px-2 py-1 font-mono text-[10px] text-ink-subtle">{field.field_key}</span>
            </div>
          )) : <p className="px-4 py-5 text-sm text-ink-muted">Guests will be asked for their name, email, and phone number.</p>}
        </div>
        <form onSubmit={addField} className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-[1fr_190px]">
          <div>
            <label htmlFor="question-label" className="mb-1 block text-xs font-semibold">Question</label>
            <input id="question-label" value={fieldForm.label} onChange={(event) => setFieldForm((current) => ({ ...current, label: event.target.value }))} placeholder="e.g. Organization or school" className="h-10 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
            {fieldErrors.label && <p className="mt-1 text-xs text-danger">{fieldErrors.label}</p>}
            {fieldErrors.field_key && <p className="mt-1 text-xs text-danger">{fieldErrors.field_key}</p>}
          </div>
          <div>
            <label htmlFor="question-type" className="mb-1 block text-xs font-semibold">Answer type</label>
            <select id="question-type" value={fieldForm.type} onChange={(event) => setFieldForm((current) => ({ ...current, type: event.target.value }))} className="h-10 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20">
              {fieldTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          {["select", "radio", "checkbox"].includes(fieldForm.type) && (
            <div className="sm:col-span-2">
              <label htmlFor="question-options" className="mb-1 block text-xs font-semibold">Choices <span className="font-normal text-ink-muted">(separate with commas)</span></label>
              <input id="question-options" value={fieldForm.options} onChange={(event) => setFieldForm((current) => ({ ...current, options: event.target.value }))} placeholder="First choice, Second choice" className="h-10 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
              {fieldErrors.options && <p className="mt-1 text-xs text-danger">{fieldErrors.options}</p>}
            </div>
          )}
          <label className="inline-flex items-center gap-2 text-xs font-medium sm:col-span-2">
            <input type="checkbox" checked={fieldForm.is_required} onChange={(event) => setFieldForm((current) => ({ ...current, is_required: event.target.checked }))} className="accent-terracotta" />
            Require an answer
          </label>
          <div className="sm:col-span-2">
            <Button type="submit" variant="outline" size="sm" loading={savingField}><Plus className="h-3.5 w-3.5" /> Add question</Button>
          </div>
        </form>
        {message && <p role="alert" className="mt-3 rounded border border-danger/20 bg-danger-soft px-3 py-2 text-xs text-danger">{message}</p>}
      </section>
    </div>
  );
}
