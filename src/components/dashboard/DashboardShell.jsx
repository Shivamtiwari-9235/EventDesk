"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Menu,
  Plus,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Events", href: "/dashboard#events", icon: CalendarDays },
  { label: "Attendees", href: "/dashboard#attendees", icon: Users },
];

export default function DashboardShell({ organization, children }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const name = organization?.name || "Your event team";
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-[76px] items-center border-b border-border px-4", collapsed && "lg:justify-center lg:px-2")}>
        <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
          {organization?.logo_url
            ? <Image src={organization.logo_url} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded border border-border object-cover" />
            : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-ink bg-terracotta font-serif text-lg font-bold text-paper-elevated shadow-lift">{initials || "E"}</span>}
          <span className={cn("min-w-0", collapsed && "lg:hidden")}>
            <span className="block truncate font-serif text-base font-semibold">EventDesk</span>
            <span className="block truncate text-[11px] text-ink-muted">{name}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="ml-auto rounded p-2 text-ink-muted hover:bg-sand lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-3 py-5">
        <p className={cn("px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle", collapsed && "lg:sr-only")}>Workspace</p>
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = label === "Overview"
            ? pathname === "/dashboard"
            : label === "Events"
              ? pathname.startsWith("/dashboard/events")
              : pathname.startsWith("/dashboard/attendees");
          return (
            <Link
              key={label}
              href={href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
              className={cn(
                "group flex h-11 items-center gap-3 rounded px-3 text-sm font-medium transition-all duration-200 hover:bg-sand/75",
                active ? "border border-ink/10 bg-sand/75 text-ink shadow-editorial" : "text-ink-muted hover:text-ink",
                collapsed && "lg:justify-center lg:px-0"
              )}
            >
              <Icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-terracotta" : "text-ink-subtle group-hover:text-ink")} />
              <span className={cn(collapsed && "lg:hidden")}>{label}</span>
              {active && <span className={cn("ml-auto h-1.5 w-1.5 rounded-full bg-terracotta", collapsed && "lg:hidden")} />}
            </Link>
          );
        })}
      </nav>

      <div className={cn("border-t border-border p-3", collapsed && "lg:px-2")}>
        <Link
          href="/dashboard/events/new"
          onClick={() => setMobileOpen(false)}
          title={collapsed ? "Create an event" : undefined}
          className={cn("group flex h-11 items-center justify-center gap-2 rounded border border-ink bg-terracotta px-3 text-sm font-semibold text-paper-elevated shadow-lift transition-all duration-200 hover:-translate-y-0.5 hover:bg-terracotta-hover active:translate-y-px active:shadow-none", collapsed && "lg:px-0")}
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span className={cn(collapsed && "lg:hidden")}>Create an event</span>
        </Link>
        <div className={cn("mt-4 flex items-center gap-2 rounded border border-border bg-paper-elevated p-2.5", collapsed && "lg:justify-center lg:px-1")}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-soft font-mono text-[10px] font-semibold text-forest">{initials || "ED"}</span>
          <span className={cn("min-w-0", collapsed && "lg:hidden")}>
            <span className="block truncate text-xs font-semibold">{name}</span>
            <span className="block text-[10px] text-ink-muted">Organizer workspace</span>
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        className="hidden h-10 items-center justify-center border-t border-border text-ink-muted transition-colors hover:bg-sand/60 hover:text-ink lg:flex"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-paper/90 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 font-serif font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded border border-ink bg-terracotta text-sm text-paper-elevated shadow-lift">E</span>
          EventDesk
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          className="rounded border border-border bg-paper-elevated p-2 text-ink transition-colors hover:bg-sand"
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>

      <aside className={cn("hidden shrink-0 border-r border-border bg-paper-elevated/80 transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col", collapsed ? "lg:w-[76px]" : "lg:w-[252px]")}>
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close navigation backdrop" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]" />
          <aside className="relative z-10 h-full w-[min(84vw,300px)] border-r border-ink/10 bg-paper-elevated shadow-lift">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">{children}</div>
      </div>
    </div>
  );
}
