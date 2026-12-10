"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Search, X } from "lucide-react";

function formatRegistrationDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function answerText(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (value && typeof value === "object") return JSON.stringify(value);
  return value == null || value === "" ? "—" : String(value);
}

export default function AttendeeTable({ eventId, registrations, registrationCount }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    if (!selected) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return registrations;
    return registrations.filter((registration) =>
      [registration.attendee_name, registration.attendee_email, registration.registration_code]
        .some((value) => value?.toLowerCase().includes(search))
    );
  }, [query, registrations]);

  return (
    <>
      <section id="attendees" className="scroll-mt-28 overflow-hidden rounded-md border border-border bg-paper-elevated shadow-editorial">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Your guest list</p>
            <h2 className="mt-1 font-serif text-xl font-semibold">Attendees <span className="font-mono text-sm font-normal text-ink-muted">({registrationCount})</span></h2>
            <p className="mt-1 text-xs text-ink-muted">Showing the most recent {registrations.length} guests.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-0 sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search attendees" placeholder="Find a guest" className="h-10 w-full rounded border border-border-strong bg-paper pl-9 pr-3 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20" />
            </label>
            <a href={`/api/events/${eventId}/export`} className="inline-flex h-10 items-center justify-center gap-2 rounded border border-ink bg-paper-elevated px-3 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-sand/60 active:translate-y-px">
              <Download className="h-3.5 w-3.5" /> Export list
            </a>
          </div>
        </div>
        {filtered.length ? (
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 bg-sand/90 text-[11px] uppercase tracking-wider text-ink-muted backdrop-blur">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Guest</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Ticket</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Pass code</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((registration, index) => (
                  <tr key={registration.id} className={`group transition-colors hover:bg-sand/40 ${index % 2 ? "bg-paper" : "bg-paper-elevated"}`}>
                    <td className="px-5 py-3">
                      <button type="button" onClick={() => setSelected(registration)} className="text-left">
                        <span className="block font-semibold text-ink transition-colors group-hover:text-terracotta">{registration.attendee_name}</span>
                        <span className="mt-0.5 block text-xs text-ink-muted">{registration.attendee_email}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{registration.ticket_categories?.name ?? "Guest pass"}</td>
                    <td className="px-4 py-3 font-mono text-xs">{registration.registration_code}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatRegistrationDate(registration.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-10 text-center">
            <p className="font-serif text-lg font-semibold">{query ? "No guests match that search." : "Your guest list is ready when you are."}</p>
            <p className="mt-1 text-sm text-ink-muted">{query ? "Try another name, email, or pass code." : "Once people sign up, you’ll find their details here."}</p>
          </div>
        )}
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button type="button" aria-label="Close guest details" onClick={() => setSelected(null)} className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]" />
          <aside role="dialog" aria-modal="true" aria-labelledby="attendee-drawer-title" className="relative flex h-full w-full max-w-md flex-col border-l border-ink/10 bg-paper-elevated shadow-lift motion-safe:animate-[drawer-in_180ms_ease-out]">
            <div className="flex items-start justify-between border-b border-border p-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Guest details</p>
                <h2 id="attendee-drawer-title" className="mt-1 font-serif text-2xl font-semibold">{selected.attendee_name}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close details" autoFocus className="rounded border border-border p-2 text-ink-muted transition-colors hover:bg-sand hover:text-ink"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <dl className="grid gap-3 rounded border border-border bg-paper p-4 text-sm">
                <div><dt className="text-xs text-ink-muted">Email</dt><dd className="mt-0.5 break-all font-medium">{selected.attendee_email}</dd></div>
                <div><dt className="text-xs text-ink-muted">Phone</dt><dd className="mt-0.5 font-medium">{selected.attendee_phone || "Not provided"}</dd></div>
                <div><dt className="text-xs text-ink-muted">Ticket</dt><dd className="mt-0.5 font-medium">{selected.ticket_categories?.name ?? "Guest pass"}</dd></div>
                <div><dt className="text-xs text-ink-muted">Pass code</dt><dd className="mt-0.5 font-mono font-semibold">{selected.registration_code}</dd></div>
                <div><dt className="text-xs text-ink-muted">Signed up</dt><dd className="mt-0.5 font-medium">{formatRegistrationDate(selected.created_at)}</dd></div>
              </dl>
              {selected.answers && Object.keys(selected.answers).length > 0 && (
                <section>
                  <h3 className="font-serif text-lg font-semibold">Their answers</h3>
                  <dl className="mt-3 divide-y divide-border rounded border border-border bg-paper-elevated px-4">
                    {Object.entries(selected.answers).map(([key, value]) => (
                      <div key={key} className="py-3">
                        <dt className="text-xs capitalize text-ink-muted">{key.replace(/[_-]/g, " ")}</dt>
                        <dd className="mt-1 break-words text-sm font-medium">{answerText(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
