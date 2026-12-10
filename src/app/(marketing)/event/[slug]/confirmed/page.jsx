import Link from "next/link";
import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, MapPin, Ticket } from "lucide-react";
import CalendarDownloadButton from "@/components/events/CalendarDownloadButton";
import PrintPassButton from "@/components/events/PrintPassButton";
import { createClient } from "@/lib/supabase/server";

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(new Date(`${value}T12:00:00`));
}

function formatTime(value) {
  const [hour, minute] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, hour, minute));
}

export default async function EventConfirmationPage({ params, searchParams }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const code = typeof query?.code === "string" ? query.code : "";
  if (!/^EVT-[A-Z0-9]{6}$/.test(code)) notFound();

  const supabase = await createClient();
  const { data: event, error } = await supabase.from("events")
    .select("id, slug, title, event_date, start_time, end_time, venue, mode, online_link, description, organizer_name")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("We couldn't load this pass.");
  if (!event) notFound();

  const qrCode = await QRCode.toDataURL(code, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 176,
    color: { dark: "#1B1A17", light: "#FFFDF9" },
  });
  const location = event.mode === "online" ? event.online_link || "Online event" : event.venue;

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 sm:py-12 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between print:hidden">
          <Link href="/" className="flex items-center gap-2 font-serif font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded border border-ink bg-terracotta text-paper-elevated shadow-lift">E</span>EventDesk
          </Link>
          <Link href={`/event/${event.slug}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"><ArrowLeft className="h-3.5 w-3.5" /> Event details</Link>
        </header>

        <section className="mb-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-forest/20 bg-forest-soft text-forest"><Check className="h-5 w-5" /></span>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-forest">You’re on the list</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Your pass is ready.</h1>
          <p className="mt-2 text-sm text-ink-muted">Keep this pass handy when you arrive.</p>
        </section>

        <article className="overflow-hidden rounded-lg border border-ink bg-paper-elevated shadow-lift print:rounded-none print:shadow-none">
          <div className="border-b border-ink bg-forest px-5 py-5 text-paper-elevated sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper-elevated/70">EventDesk · Guest pass</span>
              <span className="rounded-full border border-paper-elevated/30 px-2.5 py-1 text-[10px] font-semibold">Confirmed</span>
            </div>
            <h2 className="mt-5 max-w-2xl break-words font-serif text-3xl font-semibold leading-tight sm:text-4xl">{event.title}</h2>
            <p className="mt-2 text-sm text-paper-elevated/75">{event.organizer_name || "Your event host"}</p>
          </div>

          <div className="grid sm:grid-cols-[1fr_210px]">
            <div className="relative p-5 sm:p-8">
              <div aria-hidden="true" className="absolute -right-2 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full border border-ink bg-paper lg:block" />
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">Your details</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-ink-muted">Date</p>
                  <p className="mt-1 text-sm font-semibold">{formatDate(event.event_date)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-ink-muted">Time</p>
                  <p className="mt-1 text-sm font-semibold">{formatTime(event.start_time)} – {formatTime(event.end_time)}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[10px] uppercase tracking-wider text-ink-muted">Location</p>
                  <p className="mt-1 flex items-start gap-1.5 text-sm font-semibold"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />{location}</p>
                </div>
              </div>
              <div className="ticket-perforation my-6 h-px w-full" />
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-ink-muted">Pass code</p>
                  <p className="mt-1 font-mono text-xl font-semibold tracking-[0.08em]">{code}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-forest-soft px-2.5 py-1 text-[10px] font-semibold text-forest"><Ticket className="h-3 w-3" /> Guest pass</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center border-t border-dashed border-border bg-sand/30 p-5 sm:border-l sm:border-t-0 sm:p-6">
              <div className="rounded border border-border bg-paper-elevated p-2">
                <img src={qrCode} alt={`QR code for pass ${code}`} width="160" height="160" className="h-36 w-36 sm:h-40 sm:w-40" />
              </div>
              <p className="mt-3 text-center text-[10px] leading-4 text-ink-muted">Show this code at the door</p>
            </div>
          </div>
          <div className="border-t border-dashed border-border px-5 py-3 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-ink-subtle">
            Made for good gatherings
          </div>
        </article>

        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row print:hidden">
          <CalendarDownloadButton event={event} />
          <PrintPassButton />
        </div>
        <p className="mt-5 text-center text-xs text-ink-muted print:hidden">Need help? Contact {event.organizer_name || "your event host"}.</p>
      </div>
    </main>
  );
}
