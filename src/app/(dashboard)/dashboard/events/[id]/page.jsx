import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import AttendeeTable from "@/components/dashboard/AttendeeTable";
import EventDetailsEditor from "@/components/dashboard/EventDetailsEditor";
import EventResourceManager from "@/components/dashboard/EventResourceManager";
import EventSectionsManager from "@/components/dashboard/EventSectionsManager";
import EventStatusControl from "@/components/dashboard/EventStatusControl";
import { createClient } from "@/lib/supabase/server";

function formatEventDate(value) {
  return new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(new Date(`${value}T12:00:00`));
}

function statusStyle(status) {
  return status === "published"
    ? "border-forest/20 bg-forest-soft text-forest"
    : status === "closed"
      ? "border-border bg-sand text-ink-muted"
      : "border-terracotta/20 bg-terracotta-soft text-terracotta";
}

export default async function EventManagementPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/dashboard/events/${id}`)}`);

  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("org_id", user.id)
    .maybeSingle();
  if (eventError) throw new Error("We couldn't load this event.");
  if (!event) notFound();

  const [ticketsResult, fieldsResult, sectionsResult, registrationsResult] = await Promise.all([
    supabase.from("ticket_categories").select("id, name, description, quantity, registered_count, position").eq("event_id", id).order("position"),
    supabase.from("form_fields").select("id, label, field_key, type, is_required, options, position").eq("event_id", id).order("position"),
    supabase.from("event_sections").select("id, title, type, position, is_visible").eq("event_id", id).order("position"),
    supabase.from("registrations").select("id, registration_code, attendee_name, attendee_email, attendee_phone, answers, created_at, ticket_categories(name)", { count: "exact" }).eq("event_id", id).order("created_at", { ascending: false }).limit(100),
  ]);
  if (ticketsResult.error || fieldsResult.error || sectionsResult.error || registrationsResult.error) {
    throw new Error("We couldn't load the event details.");
  }

  const tickets = ticketsResult.data ?? [];
  const fields = fieldsResult.data ?? [];
  const sections = sectionsResult.data ?? [];
  const registrations = registrationsResult.data ?? [];
  const ticketCapacity = tickets.reduce((total, ticket) => total + ticket.quantity, 0);
  const ticketRegistrations = tickets.reduce((total, ticket) => total + ticket.registered_count, 0);
  const capacity = event.max_registrations ?? ticketCapacity;
  const registered = registrationsResult.count ?? ticketRegistrations;
  const fill = capacity ? Math.min(100, Math.round((registered / capacity) * 100)) : 0;

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Event desk
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {event.status === "published" && (
            <Link href={`/event/${event.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded border border-border bg-paper-elevated px-3 text-xs font-semibold transition-colors hover:bg-sand/60">
              View event page <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
          <EventStatusControl eventId={event.id} status={event.status} ticketCount={tickets.length} />
        </div>
      </div>

      <section className="overflow-hidden rounded-md border border-ink bg-paper-elevated shadow-lift">
        <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${statusStyle(event.status)}`}>
                {event.status === "published" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-forest motion-reduce:animate-none" />}
                {event.status}
              </span>
              <span className="rounded-full border border-border px-2.5 py-1 text-[10px] text-ink-muted">{event.category}</span>
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.17em] text-terracotta">Event workspace</p>
            <h1 className="mt-1 break-words font-serif text-3xl font-semibold tracking-tight sm:text-4xl">{event.title}</h1>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-terracotta" />{formatEventDate(event.event_date)}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-terracotta" />{event.mode === "online" ? "Online event" : event.venue}</span>
            </div>
          </div>
          <div className="rounded border border-border bg-paper p-4 lg:min-w-[220px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">Places reserved</span>
              <span className="font-mono tabular-nums text-ink-muted">{registered} / {capacity || "—"}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand">
              <div className="h-full rounded-full bg-terracotta transition-[width] duration-300" style={{ width: `${fill}%` }} />
            </div>
            <p className="mt-2 text-[10px] text-ink-muted">{capacity ? `${Math.max(0, capacity - registered)} places remain` : "No guest limit set"}</p>
          </div>
        </div>
        <nav aria-label="Event sections" className="sticky top-14 z-20 flex max-w-full gap-1 overflow-x-auto border-t border-border bg-paper-elevated/95 px-3 py-2 backdrop-blur-xl lg:top-0">
          {[
            ["Overview", "#overview", CalendarDays],
            ["Page builder", "#builder", ClipboardList],
            ["Sign-up questions", "#form", CircleHelp],
            ["Tickets", "#tickets", Ticket],
            ["Attendees", "#attendees", Users],
          ].map(([label, href, Icon]) => (
            <a key={label} href={href} className="inline-flex shrink-0 items-center gap-2 rounded px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:bg-sand/70 hover:text-ink">
              <Icon className="h-3.5 w-3.5" />{label}
            </a>
          ))}
        </nav>
      </section>

      <section id="overview" className="scroll-mt-28 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Reservations", registered, "Guests signed up", Users],
          ["Ticket types", tickets.length, "Ways to join", Ticket],
          ["Questions", fields.length, "Details requested", CircleHelp],
          ["Page sections", sections.length, "Parts of your event page", ClipboardList],
        ].map(([label, value, note, Icon]) => (
          <article key={label} className="rounded border border-border border-t-2 border-t-terracotta bg-paper-elevated p-4 shadow-editorial transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
            <div className="flex items-center justify-between text-sm font-medium text-ink-muted">
              {label}<Icon className="h-4 w-4 text-terracotta" />
            </div>
            <p className="mt-4 font-serif text-3xl font-semibold tabular-nums">{value.toLocaleString("en")}</p>
            <p className="mt-1 text-[11px] text-ink-subtle">{note}</p>
          </article>
        ))}
      </section>

      <section id="builder" className="scroll-mt-28 rounded-md border border-border bg-paper-elevated p-4 shadow-editorial sm:p-6">
        <div className="mb-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Make it yours</p>
          <h2 className="mt-1 font-serif text-xl font-semibold">Event details</h2>
          <p className="mt-1 text-sm text-ink-muted">Keep the essentials up to date for your guests.</p>
        </div>
        <EventDetailsEditor event={event} />
        <EventSectionsManager eventId={event.id} sections={sections} />
      </section>

      <EventResourceManager eventId={event.id} tickets={tickets} fields={fields} />
      <AttendeeTable eventId={event.id} registrations={registrations} registrationCount={registered} />
    </main>
  );
}
