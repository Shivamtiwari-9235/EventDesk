import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ClipboardList,
  Download,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";

const steps = [
  { number: "01", title: "Shape your event", detail: "Add the details people need to decide to join.", icon: CalendarDays },
  { number: "02", title: "Make it yours", detail: "Build a page and a sign-up flow that feel like you.", icon: Sparkles },
  { number: "03", title: "Open the doors", detail: "Share one link and welcome registrations as they arrive.", icon: Ticket },
  { number: "04", title: "Bring everyone in", detail: "Keep your guest list close and check people in with ease.", icon: Users },
];

const features = [
  {
    number: "01",
    title: "A page worth sharing",
    detail: "Turn the essentials into a polished event page, ready for your next post or invitation.",
    icon: ArrowUpRight,
    tone: "bg-paper-elevated",
  },
  {
    number: "02",
    title: "Sign-ups that fit",
    detail: "Ask for the details you need with a form made for this event.",
    icon: ClipboardList,
    tone: "bg-sand/60",
  },
  {
    number: "03",
    title: "Tickets, made simple",
    detail: "Set free ticket types and keep an eye on how many places remain.",
    icon: Ticket,
    tone: "bg-forest-soft/70",
  },
  {
    number: "04",
    title: "Your people, in one place",
    detail: "Find attendee details and take your guest list with you when you need it.",
    icon: Download,
    tone: "bg-terracotta-soft",
  },
];

export default function MarketingHomePage() {
  return (
    <main className="overflow-hidden">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 px-4 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 rounded-sm" aria-label="EventDesk home">
            <span className="flex h-9 w-9 items-center justify-center rounded border border-ink bg-terracotta font-serif text-lg font-bold text-paper-elevated shadow-lift">E</span>
            <span className="font-serif text-xl font-semibold tracking-tight">EventDesk</span>
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-4">
            <Link href="/login" className="rounded px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-sand/70 hover:text-ink">Log in</Link>
            <Link href="/signup" className="inline-flex h-10 items-center gap-2 rounded border border-ink bg-terracotta px-3 text-sm font-semibold text-paper-elevated shadow-[2px_2px_0_#1B1A17] transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracotta-hover hover:shadow-lift active:translate-y-px sm:px-4">
              <span className="hidden sm:inline">Start your event desk</span>
              <span className="sm:hidden">Get started</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:gap-14 lg:pb-28 lg:pt-24">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-forest-soft/70 px-3 py-1.5 text-xs font-semibold text-forest">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-forest opacity-40 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-forest" />
            </span>
            Live RSVPs <span className="text-forest/50">•</span> Instant Passes
          </div>
          <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-terracotta">Gather well. Welcome everyone.</p>
          <h1 className="mt-4 max-w-2xl font-serif text-[clamp(3.2rem,7vw,6.3rem)] font-semibold leading-[0.96] tracking-[-0.055em]">
            Your next event, <span className="text-terracotta">beautifully</span> in motion.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-ink-muted sm:text-lg sm:leading-8">
            From the first invitation to the last guest through the door, bring every part of your event into one thoughtful place.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="group inline-flex h-12 items-center gap-3 rounded border border-ink bg-terracotta px-5 text-sm font-semibold text-paper-elevated shadow-lift transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracotta-hover active:translate-y-px active:shadow-none">
              Create your free account
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#how-it-works" className="inline-flex h-12 items-center gap-2 rounded px-4 text-sm font-semibold text-ink transition-colors hover:bg-sand/70">
              See how it works <ArrowDownRight className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-5 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-forest" /> Free ticket options</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-forest" /> Instant confirmations</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-forest" /> No scattered spreadsheets</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
          <div className="absolute -right-3 top-8 h-[82%] w-[90%] rotate-[5deg] rounded-lg border border-ink/10 bg-sand/70 sm:right-0" />
          <div className="absolute -left-3 top-5 h-[86%] w-[93%] -rotate-[3deg] rounded-lg border border-ink/10 bg-paper-elevated shadow-editorial sm:left-0" />
          <article className="relative overflow-hidden rounded-lg border border-ink bg-paper-elevated shadow-[5px_5px_0_#1B1A17] transition-transform duration-300 hover:-translate-y-1">
            <div className="relative min-h-[310px] overflow-hidden bg-forest px-6 py-6 text-paper-elevated sm:min-h-[350px] sm:px-8 sm:py-7">
              <div aria-hidden="true" className="absolute -right-14 -top-20 h-72 w-72 rounded-full border border-paper-elevated/15" />
              <div aria-hidden="true" className="absolute -right-3 top-8 h-48 w-48 rounded-full border border-paper-elevated/15" />
              <div aria-hidden="true" className="absolute bottom-[-68px] left-[-55px] h-52 w-52 rounded-full bg-terracotta/80" />
              <div className="relative flex items-center justify-between">
                <span className="rounded-sm border border-paper-elevated/25 bg-paper-elevated/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em]">Live event preview</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-elevated px-2.5 py-1 text-[10px] font-semibold text-forest">
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" /> Open
                </span>
              </div>
              <div className="relative mt-12 max-w-sm">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper-elevated/70">Patna · March 14–15</p>
                <h2 className="mt-3 font-serif text-5xl font-semibold leading-[0.94] tracking-tight sm:text-6xl">Kshitij<br />TechFest</h2>
                <p className="mt-4 max-w-xs text-sm leading-6 text-paper-elevated/80">A bright meeting of ideas, makers, and the next big thing.</p>
              </div>
              <div className="relative mt-7 flex items-center justify-between border-t border-paper-elevated/20 pt-4">
                <div className="flex -space-x-2" aria-label="Featured speakers">
                  {[
                    ["AK", "bg-sand text-ink"],
                    ["MS", "bg-terracotta text-paper-elevated"],
                    ["RP", "bg-paper-elevated text-forest"],
                  ].map(([initials, color]) => (
                    <span key={initials} className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-forest text-[10px] font-bold ${color}`}>{initials}</span>
                  ))}
                  <span className="ml-3 self-center text-xs text-paper-elevated/75">A day with curious people</span>
                </div>
                <ArrowUpRight className="hidden h-5 w-5 sm:block" />
              </div>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:px-7 sm:py-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Places are going</span>
                  <span className="font-mono text-ink-muted">35 / 200</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand">
                  <div className="h-full w-[18%] rounded-full bg-terracotta" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-muted sm:justify-end">
                <MapPin className="h-3.5 w-3.5 text-terracotta" /> Gyan Bhawan, Patna
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-border bg-paper-elevated/75 px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-terracotta">A calmer way to host</p>
              <h2 className="mt-3 max-w-xl font-serif text-4xl font-semibold tracking-tight sm:text-5xl">How EventDesk works</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-ink-muted">Four small steps from “let’s do this” to “glad you came.”</p>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ number, title, detail, icon: Icon }, index) => (
              <article key={number} className="group relative rounded-md border border-border bg-paper p-5 transition-all duration-200 hover:-translate-y-1 hover:border-ink/40 hover:shadow-editorial">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-terracotta">{number}</span>
                  <Icon className="h-4 w-4 text-ink-muted transition-colors group-hover:text-terracotta" />
                </div>
                <h3 className="mt-8 font-serif text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{detail}</p>
                {index < steps.length - 1 && <div aria-hidden="true" className="absolute -right-2 top-7 z-10 hidden h-px w-4 bg-border lg:block" />}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-terracotta">Everything in its right place</p>
          <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Less busywork. More being there.</h2>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {features.map(({ number, title, detail, icon: Icon, tone }) => (
            <article key={number} className={`group relative min-h-[215px] overflow-hidden rounded-md border border-ink/15 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-ink/40 hover:shadow-lift sm:p-8 ${tone}`}>
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs text-ink-muted">{number} / 04</span>
                <span className="flex h-10 w-10 items-center justify-center rounded border border-ink/15 bg-paper-elevated/80 transition-transform duration-200 group-hover:rotate-[-5deg]">
                  <Icon className="h-5 w-5 text-terracotta" />
                </span>
              </div>
              <h3 className="mt-9 font-serif text-2xl font-semibold">{title}</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">{detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-lg border border-ink bg-ink px-6 py-10 text-paper-elevated shadow-lift sm:px-10 sm:py-14 lg:px-14">
          <div aria-hidden="true" className="absolute -right-12 -top-32 h-96 w-96 rounded-full border border-paper-elevated/10" />
          <div aria-hidden="true" className="absolute -right-1 -top-16 h-72 w-72 rounded-full border border-paper-elevated/10" />
          <div className="relative flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sand">Make room for a good gathering</p>
              <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Your next event starts here.</h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-sand/80">Create a welcoming page, share it with your people, and enjoy the day you worked hard to make.</p>
            </div>
            <Link href="/signup" className="group inline-flex h-12 shrink-0 items-center gap-3 rounded border border-paper-elevated bg-paper-elevated px-5 text-sm font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-sand active:translate-y-px">
              Start your event desk <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="font-serif text-sm font-semibold text-ink">EventDesk</span>
          <span>Thoughtful tools for people who bring people together.</span>
        </div>
      </footer>
    </main>
  );
}
