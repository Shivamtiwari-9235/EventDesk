import { z } from "zod";

export const slugSchema = z.string().trim().min(3).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens only.");
export const phoneSchema = z.string().trim().min(7).max(20).regex(/^[+\d\s()-]+$/, "Enter a valid phone number.");
export const emailSchema = z.string().trim().email("Enter a valid email address.");

export function toSlug(title) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
