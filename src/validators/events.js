import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().trim().min(3, "Use at least 3 characters for the event name.").max(120, "Keep the event name under 120 characters."),
  category: z.string().trim().min(1, "Choose an event type.").max(60),
  description: z.string().trim().max(5000, "Keep the description under 5,000 characters."),
  event_date: z.string().refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }, "Choose a valid event date."),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a start time."),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, "Choose an end time."),
  mode: z.enum(["offline", "online"]),
  venue: z.string().trim().max(250, "Keep the location under 250 characters."),
  online_link: z.union([
    z.literal(""),
    z.string().trim().url("Enter a valid event link.").max(500, "Keep the event link under 500 characters."),
  ]),
  max_registrations: z.string().trim()
    .transform((value) => value === "" ? null : Number(value))
    .pipe(z.number().int("Enter a whole number.").positive("Enter at least one place.").nullable()),
}).superRefine((event, context) => {
  if (event.end_time <= event.start_time) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["end_time"], message: "The end time should be after the start time." });
  }
  if (event.mode === "offline" && !event.venue) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["venue"], message: "Add a location for an in-person event." });
  }
});

export const ticketCategorySchema = z.object({
  name: z.string().trim().min(2, "Add a ticket name.").max(60, "Keep the ticket name under 60 characters."),
  description: z.string().trim().max(300, "Keep the ticket note under 300 characters."),
  quantity: z.string().trim()
    .transform((value) => value === "" ? Number.NaN : Number(value))
    .pipe(z.number().int("Enter a whole number.").positive("Add at least one place.")),
});

export const formFieldSchema = z.object({
  label: z.string().trim().min(2, "Add a question label.").max(80, "Keep the label under 80 characters."),
  field_key: z.string().regex(/^[a-z0-9]+(?:_[a-z0-9]+)*$/, "Use lowercase letters, numbers, and underscores."),
  type: z.enum(["text", "textarea", "email", "phone", "number", "select", "radio", "checkbox", "date"]),
  is_required: z.boolean(),
});

export const eventSectionSchema = z.object({
  title: z.string().trim().min(2, "Add a section title.").max(100, "Keep the title under 100 characters."),
  type: z.enum(["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact", "highlights", "custom", "hero", "registration"]),
  text: z.string().trim().max(5000, "Keep the section under 5,000 characters."),
});
