"use client";

import { CalendarPlus } from "lucide-react";

function escapeCalendarText(value) {
  return String(value || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function calendarDate(date, time) {
  const [year, month, day] = date.split("-");
  const [hour = "00", minute = "00", second = "00"] = time.split(":");
  return `${year}${month}${day}T${hour}${minute}${second.padEnd(2, "0")}`;
}

export default function CalendarDownloadButton({ event }) {
  function downloadCalendarFile() {
    const contents = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//EventDesk//Event Calendar//EN",
      "BEGIN:VEVENT",
      `UID:${escapeCalendarText(event.slug)}@eventdesk`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
      `DTSTART:${calendarDate(event.event_date, event.start_time)}`,
      `DTEND:${calendarDate(event.event_date, event.end_time)}`,
      `SUMMARY:${escapeCalendarText(event.title)}`,
      `LOCATION:${escapeCalendarText(event.mode === "online" ? event.online_link || "Online" : event.venue)}`,
      `DESCRIPTION:${escapeCalendarText(event.description || "Event pass from EventDesk.")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([contents], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${event.slug}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <button type="button" onClick={downloadCalendarFile} className="inline-flex h-11 items-center justify-center gap-2 rounded border border-ink bg-paper-elevated px-4 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-sand/60 active:translate-y-px print:hidden">
      <CalendarPlus className="h-4 w-4 text-terracotta" /> Add to calendar
    </button>
  );
}
