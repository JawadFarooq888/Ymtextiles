import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(80, "That name is too long"),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  message: z
    .string()
    .trim()
    .min(5, "Please write your message")
    .max(1500, "Please keep your message under 1500 characters"),
});

export type ContactValues = z.output<typeof contactSchema>;
