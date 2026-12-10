import { describe, it, expect } from "vitest";
import { slugSchema, toSlug } from "../src/validators/common";
import { csvCell } from "../src/lib/utils/csv";
import { eventSchema, ticketCategorySchema } from "../src/validators/events";

describe("EventDesk Core Utilities (JS)", () => {
  it("validates readable slugs", () => {
    expect(slugSchema.safeParse("kshitij-techfest-2027").success).toBe(true);
    expect(slugSchema.safeParse("Bad Slug!").success).toBe(false);
  });

  it("generates clean slugs", () => {
    expect(toSlug("Print & Zine Gathering 2027!")).toBe("print-zine-gathering-2027");
  });

  it("escapes CSV commas, quotes, and prevents formula injection", () => {
    expect(csvCell("=SUM(1+1)")).toBe("'=SUM(1+1)");
    expect(csvCell("@cmd")).toBe("'@cmd");
    expect(csvCell('Patna, "Bihar"')).toBe('"Patna, ""Bihar"""');
  });

  it("validates event times and converts an optional guest limit", () => {
    const event = {
      title: "Community gathering",
      category: "Community",
      description: "",
      event_date: "2027-03-14",
      start_time: "09:30",
      end_time: "17:30",
      mode: "offline",
      venue: "Gyan Bhawan, Patna",
      online_link: "",
      max_registrations: "120",
    };

    expect(eventSchema.safeParse(event).data.max_registrations).toBe(120);
    expect(eventSchema.safeParse({ ...event, event_date: "2027-02-31" }).success).toBe(false);
    expect(eventSchema.safeParse({ ...event, end_time: "09:00" }).success).toBe(false);
  });

  it("rejects zero-capacity ticket types", () => {
    expect(ticketCategorySchema.safeParse({ name: "Student pass", description: "", quantity: "1" }).success).toBe(true);
    expect(ticketCategorySchema.safeParse({ name: "Student pass", description: "", quantity: "0" }).success).toBe(false);
  });
});
