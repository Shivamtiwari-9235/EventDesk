import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, MapPin, Sparkles } from "lucide-react";
import PublicRegistrationForm from "@/components/events/PublicRegistrationForm";
import { createClient } from "@/lib/supabase/server";

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(new Date(`${value}T12:00:00`));
}

function formatTime(value) {
  const [hour, minute] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, hour, minute));
}

function sectionText(content) {
  if (!content || typeof content !== "object") return "";
  const value = content.text ?? content.body ?? content.description;
  return typeof value === "string" ? value : "";
}

export default async function PublicEventPage({ params }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (eventError) throw new Error("We couldn't load this event.");
  if (!event) notFound();

  const [sectionsResult, ticketsResult, fieldsResult] = await Promise.all([
    supabase.from("event_sections").select("id, type, title, content, position, is_visible").eq("event_id", event.id).eq("is_visible", true).order("position"),
    supabase.from("ticket_categories").select("id, name, description, quantity, registered_count, position").eq("event_id", event.id).order("position"),
    supabase.from("form_fields").select("id, label, field_key, type, is_required, options, position").eq("event_id", event.id).order("position"),
  ]);
  if (sectionsResult.error || ticketsResult.error || fieldsResult.error) throw new Error("We couldn't load the event details.");

  const sections = sectionsResult.data ?? [];
  const tickets = ticketsResult.data ?? [];
  const fields = fieldsResult.data ?? [];
  const sold = tickets.reduce((total, ticket) => total + ticket.registered_count, 0);
  const ticketCapacity = tickets.reduce((total, ticket) => total + ticket.quantity, 0);
  const capacity = event.max_registrations ?? ticketCapacity;
  const remaining = capacity ? Math.max(0, capacity - sold) : null;
  const progress = capacity ? Math.min(100, Math.round((sold / capacity) * 100)) : 0;
  const now = Date.now();
  const registrationOpen = (remaining === null || remaining > 0)
    && (!event.registration_start || now >= new Date(event.registration_start).getTime())
    && (!event.registration_end || now <= new Date(event.registration_end).getTime());
  const location = event.mode === "online" ? "Online gathering" : event.venue;
  const faqs = sections.filter((section) => section.type === "faqs");
  const otherSections = sections.filter((section) => section.type !== "faqs");

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/85 px-4 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-serif font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded border border-ink bg-terracotta text-paper-elevated shadow-lift">E</span>
            EventDesk
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"><ArrowLeft className="h-3.5 w-3.5" /> EventDesk home</Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-12">
          <div className="min-w-0">
            <section className="relative min-h-[360px] overflow-hidden rounded-lg border border-ink bg-forest text-paper-elevated shadow-lift sm:min-h-[450px]">
              {event.banner_url ? (
                <Image src={event.banner_url} alt="" fill priority sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" />
              ) : (
                <>
                  <div aria-hidden="true" className="absolute -right-10 -top-20 h-80 w-80 rounded-full border border-paper-elevated/15" />
                  <div aria-hidden="true" className="absolute right-8 top-12 h-52 w-52 rounded-full border border-paper-elevated/15" />
                  <div aria-hidden="true" className="absolute -bottom-16 -left-12 h-60 w-60 rounded-full bg-terracotta/75" />
                </>
              )}
              <div className={`absolute inset-0 ${event.banner_url ? "bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" : "bg-gradient-to-r from-ink/15 to-transparent"}`} />
              <div className="relative flex min-h-[360px] flex-col justify-between p-6 sm:min-h-[450px] sm:p-10">
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-sm border border-paper-elevated/35 bg-ink/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-sm">{event.category}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-elevated px-3 py-1.5 text-[10px] font-semibold text-forest">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-terracotta motion-reduce:animate-none" /> Open for sign-ups
                  </span>
                </div>
                <div className="max-w-3xl">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper-elevated/75">{event.organizer_name || "A gathering to remember"}</p>
                  <h1 className="mt-3 break-words font-serif text-4xl font-semibold leading-[0.98] tracking-tight sm:text-6xl">{event.title}</h1>
                </div>
              </div>
            </section>

            <section className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded border border-border bg-paper-elevated p-4 shadow-editorial">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div><p className="text-[10px] uppercase tracking-wider text-ink-muted">Date</p><p className="mt-1 text-sm font-semibold">{formatDate(event.event_date)}</p></div>
              </div>
              <div className="flex items-start gap-3 rounded border border-border bg-paper-elevated p-4 shadow-editorial">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div><p className="text-[10px] uppercase tracking-wider text-ink-muted">Time</p><p className="mt-1 text-sm font-semibold">{formatTime(event.start_time)} – {formatTime(event.end_time)}</p></div>
              </div>
              <div className="flex items-start gap-3 rounded border border-border bg-paper-elevated p-4 shadow-editorial">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div><p className="text-[10px] uppercase tracking-wider text-ink-muted">Where</p><p className="mt-1 break-words text-sm font-semibold">{location}</p></div>
              </div>
            </section>

            <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_260px]">
              <div className="min-w-0">
                <section className="rounded-md border border-border bg-paper-elevated p-5 shadow-editorial sm:p-7">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">The gathering</p>
                  <h2 className="mt-2 font-serif text-2xl font-semibold">Come be part of it.</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted">{event.description || "Join us for a day of ideas, conversation, and good company."}</p>
                </section>

                {otherSections.map((section) => (
                  <section key={section.id} className="mt-4 rounded-md border border-border bg-paper-elevated p-5 shadow-editorial sm:p-7">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">{section.type.replace(/_/g, " ")}</p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold">{section.title}</h2>
                    {sectionText(section.content) && <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted">{sectionText(section.content)}</p>}
                  </section>
                ))}

                {faqs.length > 0 && (
                  <section className="mt-8">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">A few helpful details</p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold">Questions, answered</h2>
                    <div className="mt-4 space-y-2">
                      {faqs.map((faq) => (
                        <details key={faq.id} className="group rounded border border-border bg-paper-elevated shadow-editorial open:border-ink/30">
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-medium transition-colors hover:bg-sand/35 focus-visible:rounded">
                            <span>{faq.title}</span><span className="font-mono text-xs text-terracotta transition-transform group-open:rotate-45">+</span>
                          </summary>
                          {sectionText(faq.content) && <p className="border-t border-border px-4 py-3 text-sm leading-6 text-ink-muted">{sectionText(faq.content)}</p>}
                        </details>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              <aside className="h-fit rounded-md border border-border bg-paper-elevated p-5 shadow-editorial xl:sticky xl:top-24">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold">Places</h2>
                  <Sparkles className="h-4 w-4 text-terracotta" />
                </div>
                {tickets.length ? (
                  <>
                    <p className="mt-2 text-xs text-ink-muted">{remaining === null ? "Choose your pass and join us." : `${remaining} ${remaining === 1 ? "place" : "places"} still available`}</p>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sand">
                      <div className="h-full rounded-full bg-forest" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="mt-4 space-y-2">
                      {tickets.map((ticket) => (
                        <div key={ticket.id} className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-b-0">
                          <span className="min-w-0 truncate text-xs font-medium">{ticket.name}</span>
                          <span className="shrink-0 font-mono text-[10px] text-ink-muted">{Math.max(0, ticket.quantity - ticket.registered_count)} left</span>
                        </div>
                      ))}
                    </div>
                    <a href="#registration" className="mt-4 inline-flex h-10 w-full items-center justify-center rounded border border-ink bg-terracotta px-3 text-sm font-semibold text-paper-elevated shadow-lift transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracotta-hover">
                      Save your place
                    </a>
                  </>
                ) : (
                  <p className="mt-2 text-xs leading-5 text-ink-muted">Sign-up details will be shared here soon.</p>
                )}
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-[10px] uppercase tracking-wider text-ink-muted">Hosted by</p>
                  <p className="mt-1 text-sm font-semibold">{event.organizer_name || "Event organizer"}</p>
                  {event.contact_email && <a className="mt-1 block break-all text-xs text-terracotta underline underline-offset-2" href={`mailto:${event.contact_email}`}>Contact the host</a>}
                </div>
              </aside>
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <PublicRegistrationForm eventSlug={event.slug} tickets={tickets} fields={fields} available={registrationOpen} />
          </aside>
        </div>
      </div>
      <footer className="border-t border-border px-4 py-6 text-center text-xs text-ink-muted">
        Made for good gatherings by <Link href="/" className="font-semibold text-ink hover:text-terracotta">EventDesk</Link>
      </footer>
    </main>
  );
}
