"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";
import { emailSchema, phoneSchema } from "@/validators/common";

function makeAnswerSchema(fields) {
  const shape = {
    full_name: z.string().trim().min(2, "Enter your name."),
    email: emailSchema,
    phone: z.union([z.literal(""), phoneSchema]),
  };

  fields.forEach((field) => {
    if (field.field_key === "phone") {
      shape.phone = field.is_required ? phoneSchema : z.union([z.literal(""), phoneSchema]);
      return;
    }
    if (field.field_key === "email") {
      shape.email = emailSchema;
      return;
    }
    if (Object.prototype.hasOwnProperty.call(shape, field.field_key)) return;
    const options = Array.isArray(field.options) ? field.options : [];
    if (field.type === "checkbox" && options.length) {
      shape[field.field_key] = field.is_required
        ? z.array(z.string()).min(1, `${field.label} is required.`)
        : z.array(z.string());
      return;
    }
    if (field.type === "checkbox") {
      shape[field.field_key] = field.is_required
        ? z.boolean().refine(Boolean, `${field.label} is required.`)
        : z.boolean();
      return;
    }
    if (field.type === "email") {
      const email = emailSchema;
      shape[field.field_key] = field.is_required ? email : z.union([z.literal(""), email]);
      return;
    }
    if (field.type === "file") {
      const fileLink = z.string().trim().url("Add a valid link to your file.");
      shape[field.field_key] = field.is_required ? fileLink : z.union([z.literal(""), fileLink]);
      return;
    }
    shape[field.field_key] = field.is_required
      ? z.string().trim().min(1, `${field.label} is required.`)
      : z.string();
  });

  return z.object(shape);
}

function initialAnswers(fields) {
  return fields.reduce((answers, field) => {
    if (Object.prototype.hasOwnProperty.call(answers, field.field_key)) return answers;
    if (field.type === "checkbox") {
      answers[field.field_key] = Array.isArray(field.options) && field.options.length ? [] : false;
    } else {
      answers[field.field_key] = "";
    }
    return answers;
  }, { full_name: "", email: "", phone: "" });
}

export default function PublicRegistrationForm({ eventSlug, tickets, fields, available = true }) {
  const router = useRouter();
  const schema = useMemo(() => makeAnswerSchema(fields), [fields]);
  const [answers, setAnswers] = useState(() => initialAnswers(fields));
  const [ticketId, setTicketId] = useState(() => tickets.find((ticket) => ticket.registered_count < ticket.quantity)?.id || "");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function updateAnswer(key, value) {
    setAnswers((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: "" }));
    setErrorMessage("");
  }

  function renderCustomField(field) {
    const id = `guest-${field.field_key}`;
    const errorId = `${id}-error`;
    const value = answers[field.field_key];
    const options = Array.isArray(field.options) ? field.options : [];
    const common = {
      id,
      name: field.field_key,
      required: field.is_required,
      "aria-invalid": Boolean(fieldErrors[field.field_key]),
      "aria-describedby": fieldErrors[field.field_key] ? errorId : undefined,
      className: "h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm transition-colors focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20",
    };

    return (
      <div key={field.id}>
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
          {field.label}{field.is_required && <span className="ml-1 text-terracotta" aria-hidden="true">*</span>}
        </label>
        {field.type === "textarea" ? (
          <textarea {...common} rows={3} value={value} onChange={(event) => updateAnswer(field.field_key, event.target.value)} className={`${common.className} h-auto py-2.5`} />
        ) : field.type === "select" ? (
          <select {...common} value={value} onChange={(event) => updateAnswer(field.field_key, event.target.value)}>
            <option value="">Choose an option</option>
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        ) : field.type === "radio" ? (
          <div className="flex flex-wrap gap-2">
            {options.map((option) => (
              <label key={option} className={`inline-flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm transition-colors ${value === option ? "border-ink bg-sand/60" : "border-border bg-paper hover:bg-sand/40"}`}>
                <input type="radio" name={field.field_key} value={option} required={field.is_required} checked={value === option} onChange={() => updateAnswer(field.field_key, option)} className="accent-terracotta" />
                {option}
              </label>
            ))}
          </div>
        ) : field.type === "checkbox" && options.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {options.map((option) => (
              <label key={option} className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={value.includes(option)}
                  onChange={(event) => updateAnswer(field.field_key, event.target.checked ? [...value, option] : value.filter((item) => item !== option))}
                  className="accent-terracotta"
                />
                {option}
              </label>
            ))}
          </div>
        ) : field.type === "checkbox" ? (
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean(value)} onChange={(event) => updateAnswer(field.field_key, event.target.checked)} className="accent-terracotta" />
            {field.label}
          </label>
        ) : (
          <input
            {...common}
            type={field.type === "phone" ? "tel" : field.type === "number" ? "number" : field.type === "file" ? "url" : field.type}
            value={value}
            onChange={(event) => updateAnswer(field.field_key, event.target.value)}
            placeholder={field.type === "file" ? "Paste a shareable file link" : undefined}
          />
        )}
        {fieldErrors[field.field_key] && <p id={errorId} className="mt-1.5 text-xs text-danger">{fieldErrors[field.field_key]}</p>}
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setFieldErrors({});

    if (!ticketId) {
      setErrorMessage("Choose a ticket type to continue.");
      return;
    }
    const result = schema.safeParse(answers);
    if (!result.success) {
      setFieldErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("submit_registration", {
        p_event_slug: eventSlug,
        p_ticket_category_id: ticketId,
        p_answers: result.data,
      });
      if (error) {
        setErrorMessage("We couldn't complete your sign-up. Please try again.");
        return;
      }
      if (!data?.ok) {
        setErrorMessage(data?.message || "Places are no longer available for this ticket.");
        return;
      }
      router.push(`/event/${eventSlug}/confirmed?code=${encodeURIComponent(data.registration_code)}`);
      router.refresh();
    } catch {
      setErrorMessage("We couldn't complete your sign-up right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const baseFields = new Set(["full_name", "email", "phone"]);
  const customFields = fields.filter((field) => !baseFields.has(field.field_key));
  const listedEmail = fields.find((field) => field.field_key === "email");
  const listedPhone = fields.find((field) => field.field_key === "phone");

  return (
    <section id="registration" className="scroll-mt-28 rounded-md border border-ink bg-paper-elevated p-5 shadow-lift sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Save your place</p>
          <h2 className="mt-1 font-serif text-2xl font-semibold">Join the guest list</h2>
        </div>
        <span className="rounded-full border border-forest/20 bg-forest-soft px-2.5 py-1 text-[10px] font-semibold text-forest">Free</span>
      </div>
      {tickets.length && available ? (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Choose a ticket</legend>
            <div className="space-y-2">
              {tickets.map((ticket) => {
                const available = ticket.quantity - ticket.registered_count;
                const soldOut = available <= 0;
                return (
                  <label key={ticket.id} className={`flex items-center justify-between gap-3 rounded border p-3 transition-all ${soldOut ? "cursor-not-allowed border-border bg-sand/35 opacity-60" : ticketId === ticket.id ? "cursor-pointer border-ink bg-sand/55 shadow-editorial" : "cursor-pointer border-border bg-paper hover:border-ink/35"}`}>
                    <span className="flex min-w-0 items-center gap-2.5">
                      <input type="radio" name="ticket" value={ticket.id} checked={ticketId === ticket.id} onChange={() => setTicketId(ticket.id)} disabled={soldOut} className="accent-terracotta" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{ticket.name}</span>
                        <span className="block text-[11px] text-ink-muted">{soldOut ? "Fully reserved" : `${available} places left`}</span>
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-medium">Free</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="guest-full-name" className="mb-1.5 block text-sm font-semibold">Your name <span className="text-terracotta" aria-hidden="true">*</span></label>
            <input id="guest-full-name" name="full_name" autoComplete="name" required value={answers.full_name} onChange={(event) => updateAnswer("full_name", event.target.value)} aria-invalid={Boolean(fieldErrors.full_name)} aria-describedby={fieldErrors.full_name ? "guest-full-name-error" : undefined} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
            {fieldErrors.full_name && <p id="guest-full-name-error" className="mt-1 text-xs text-danger">{fieldErrors.full_name}</p>}
          </div>
          {!listedEmail && (
            <div>
              <label htmlFor="guest-email" className="mb-1.5 block text-sm font-semibold">Email address <span className="text-terracotta" aria-hidden="true">*</span></label>
              <input id="guest-email" name="email" type="email" autoComplete="email" required value={answers.email} onChange={(event) => updateAnswer("email", event.target.value)} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "guest-email-error" : undefined} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
              {fieldErrors.email && <p id="guest-email-error" className="mt-1 text-xs text-danger">{fieldErrors.email}</p>}
            </div>
          )}
          {listedEmail && renderCustomField(listedEmail)}
          {!listedPhone && (
            <div>
              <label htmlFor="guest-phone" className="mb-1.5 block text-sm font-semibold">Phone number <span className="font-normal text-ink-muted">(optional)</span></label>
              <input id="guest-phone" name="phone" type="tel" autoComplete="tel" value={answers.phone} onChange={(event) => updateAnswer("phone", event.target.value)} className="h-11 w-full rounded border border-border-strong bg-paper px-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
            </div>
          )}
          {listedPhone && renderCustomField(listedPhone)}
          {customFields.map(renderCustomField)}
          {errorMessage && <p role="alert" className="rounded border border-danger/20 bg-danger-soft px-3 py-2.5 text-sm text-danger">{errorMessage}</p>}
          <Button type="submit" className="h-12 w-full" loading={loading}>Reserve my free place</Button>
          <p className="text-center text-[11px] leading-5 text-ink-muted">Your pass will be ready as soon as you sign up.</p>
        </form>
      ) : (
        <div className="mt-5 rounded border border-dashed border-border-strong bg-paper px-4 py-5 text-center">
          <p className="text-sm font-semibold">{tickets.length ? "Sign-ups aren’t open right now." : "Sign-ups aren’t open just yet."}</p>
          <p className="mt-1 text-xs leading-5 text-ink-muted">Please check back soon for ticket availability.</p>
        </div>
      )}
    </section>
  );
}
