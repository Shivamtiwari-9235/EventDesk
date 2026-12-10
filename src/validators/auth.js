import { z } from "zod";
import { emailSchema, phoneSchema } from "./common";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Organization name must be at least 2 characters."),
  email: emailSchema,
  phone: phoneSchema,
  password: z.string().min(8, "Password must be at least 8 characters.").regex(/[A-Z]/, "Include an uppercase letter.").regex(/[0-9]/, "Include a number."),
  description: z.string().trim().max(500).optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});
