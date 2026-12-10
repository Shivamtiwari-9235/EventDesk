import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Plus,
  Ticket,
  Users,
} from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function formatDate(value, options) {
  if (!value) return "Date to be set";
  const date = value.includes("T") ? new Date(value) : new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en", options).format(date);
}

function eventStatusClass(status) {
  if (status === "published") return "border-forest/20 bg-forest-soft text-forest";
  if (status === "closed") return "border-border bg-sand text-ink-muted";
  return "border-terracotta/20 bg-terracotta-soft text-terracotta";
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: org } = await supabase.from("organizations").select("*").eq("id", user.id).single();
  const { data: events } = await supabase.from("events").select("*").eq("org_id", user.id).order("event_date", { ascending: true });
  const { data: recentRegs } = await supabase
    .from("registrations")
    .select("id, attendee_name, registration_code, created_at, events(title)")
    .order("created_at", { ascending: false })
    .limit(10);

  const eventIds = events?.map((event) => event.id) ?? [];
  const { data: ticketRows } = eventIds.length
    ? await supabase.from("ticket_categories").select("event_id, quantity, registered_count").in("event_id", eventIds)
    : { data: [] };
  const ticketTotals = (ticketRows ?? []).reduce((totals, ticket) => {
    const current = totals[ticket.event_id] ?? { capacity: 0, registered: 0 };
    current.capacity += ticket.quantity;
    current.registered += ticket.registered_count;
    totals[ticket.event_id] = current;
    return totals;
  }, {});

  const totalEvents = events?.length ?? 0;
  const activeEvents = events?.filter((event) => event.status === "published").length ?? 0;
  const totalRegistrations = Object.values(ticketTotals).reduce((total, item) => total + item.registered, 0);

  return (
    <main className="space-y-8">
      <section className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-terracotta">{org?.name ?? "Your event desk"}</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">A good day to gather.</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">Your events, guests, and next steps—together in one place.</p>
        </div>
        <Link href="/dashboard/events/new" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded border border-ink bg-terracotta px-4 text-sm font-semibold text-paper-elevated shadow-lift transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracotta-hover active:translate-y-px active:shadow-none">
          <Plus className="h-4 w-4" /> Create an event
        </Link>
      </section>

      <section aria-label="Event overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "All events", value: totalEvents, note: "On your event desk", icon: CalendarDays, accent: "border-t-terracotta" },
          { label: "Open to guests", value: activeEvents, note: "Published and welcoming", icon: CheckCircle2, accent: "border-t-forest" },
          { label: "Places reserved", value: totalRegistrations, note: "Across your ticket types", icon: Ticket, accent: "border-t-ink" },
          { label: "Recent guests", value: recentRegs?.length ?? 0, note: "Latest registrations", icon: Users, accent: "border-t-terracotta" },
        ].map(({ label, value, note, icon: Icon, accent }) => (
          <article key={label} className={`group rounded-md border border-border border-t-2 bg-paper-elevated p-4 shadow-editorial transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-lift sm:p-5 ${accent}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-ink-muted">{label}</p>
              <span className="flex h-8 w-8 items-center justify-center rounded border border-border bg-paper text-terracotta transition-transform duration-200 group-hover:rotate-[-4deg]">
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-4 font-serif text-4xl font-semibold tabular-nums">{value.toLocaleString("en")}</p>
            <p className="mt-1 text-xs text-ink-subtle">{note}</p>
          </article>
        ))}
      </section>

      <section id="events" className="scroll-mt-24">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">Your calendar</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold">Events</h2>
          </div>
          <span className="text-xs text-ink-muted">{totalEvents} {totalEvents === 1 ? "event" : "events"}</span>
        </div>

        {events?.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {events.map((event) => {
              const date = event.event_date ? new Date(`${event.event_date}T12:00:00`) : null;
              const totals = ticketTotals[event.id] ?? { capacity: event.max_registrations ?? 0, registered: 0 };
              const capacity = event.max_registrations ?? totals.capacity;
              const progress = capacity > 0 ? Math.min(100, Math.round((totals.registered / capacity) * 100)) : 0;
              return (
                <article key={event.id} className="group relative overflow-hidden rounded-md border border-border bg-paper-elevated p-4 shadow-editorial transition-all duration-200 hover:-translate-y-1 hover:border-ink/35 hover:shadow-lift sm:p-5">
                  <div className="flex gap-4">
                    <div className="flex h-[72px] w-[62px] shrink-0 flex-col items-center justify-center rounded border border-ink/10 bg-sand/60">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-terracotta">{date ? formatDate(event.event_date, { month: "short" }) : "TBD"}</span>
                      <span className="font-serif text-3xl font-semibold leading-none tabular-nums">{date ? date.getDate().toString().padStart(2, "0") : "—"}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${eventStatusClass(event.status)}`}>
                          {event.status === "published" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-forest motion-reduce:animate-none" />}
                          {event.status}
                        </span>
                        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-ink-muted">{event.category || "Event"}</span>
                      </div>
                      <h3 className="mt-2 truncate font-serif text-xl font-semibold">{event.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{formatDate(event.event_date, { weekday: "short", month: "short", day: "numeric" })}</span>
                        <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{event.mode === "online" ? "Online" : event.venue || "Location to be set"}</span>
                      </div>
                    </div>
                    <Link href={`/dashboard/events/${event.id}`} aria-label={`Open ${event.title}`} className="hidden h-9 w-9 shrink-0 items-center justify-center rounded border border-border text-ink-muted transition-all duration-200 hover:border-ink hover:bg-sand hover:text-ink focus-visible:opacity-100 md:flex md:opacity-0 md:group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <div className="mt-5 border-t border-border pt-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="text-ink-muted">Guest places</span>
                      <span className="font-mono tabular-nums">{totals.registered} / {capacity || "—"}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-sand">
                      <div className="h-full rounded-full bg-terracotta transition-[width] duration-300" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {[
                        ["Builder", `/dashboard/events/${event.id}#builder`],
                        ["Form", `/dashboard/events/${event.id}#form`],
                        ["Tickets", `/dashboard/events/${event.id}#tickets`],
                        ["Attendees", `/dashboard/events/${event.id}#attendees`],
                      ].map(([label, href]) => (
                        <Link key={label} href={href} className="rounded border border-border px-2.5 py-1.5 text-[11px] font-medium text-ink-muted transition-all duration-150 hover:-translate-y-px hover:border-ink/40 hover:bg-sand/60 hover:text-ink">
                          {label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-border-strong bg-paper-elevated px-6 py-12 text-center shadow-editorial">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border bg-sand/60 text-terracotta"><CalendarDays className="h-5 w-5" /></span>
            <h3 className="mt-4 font-serif text-xl font-semibold">Your first event is waiting</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-muted">Create a page, invite your guests, and keep every detail close at hand.</p>
            <Link href="/dashboard/events/new" className="mt-5 inline-flex h-10 items-center gap-2 rounded border border-ink bg-terracotta px-4 text-sm font-semibold text-paper-elevated shadow-lift transition-all hover:-translate-y-0.5 hover:bg-terracotta-hover">
              <Plus className="h-4 w-4" /> Create an event
            </Link>
          </div>
        )}
      </section>

      <section id="attendees" className="scroll-mt-24 overflow-hidden rounded-md border border-border bg-paper-elevated shadow-editorial">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">Just in</p>
            <h2 className="mt-1 font-serif text-xl font-semibold">Recent guests</h2>
          </div>
          <span className="text-xs text-ink-muted">Latest registrations across your events</span>
        </div>
        {recentRegs?.length ? (
          <div className="divide-y divide-border">
            {recentRegs.slice(0, 6).map((registration) => (
              <div key={registration.id} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-sand/35 sm:px-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-paper font-serif text-sm font-semibold text-forest">
                  {(registration.attendee_name || "?").slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{registration.attendee_name}</p>
                  <p className="truncate text-xs text-ink-muted">{registration.events?.title || "Your event"}</p>
                </div>
                <span className="hidden font-mono text-[10px] text-ink-subtle sm:block">{registration.registration_code}</span>
                <span className="text-[11px] text-ink-muted">{formatDate(registration.created_at, { month: "short", day: "numeric" })}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-9 text-center">
            <Users className="mx-auto h-5 w-5 text-ink-subtle" />
            <p className="mt-2 text-sm font-medium">Your guest list will grow here.</p>
            <p className="mt-1 text-xs text-ink-muted">Share a published event to welcome your first guests.</p>
          </div>
        )}
      </section>
    </main>
  );
}
