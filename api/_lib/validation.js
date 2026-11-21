import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .max(254);

export const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  email: emailSchema,
  ideaIds: z.array(z.string().uuid()).max(20).default([]),
  marketingConsent: z.literal(true),
  website: z.string().max(0).optional().or(z.literal('')),
});

export const confirmSchema = z.object({
  token: z.string().min(20).max(200),
});

export const manageUpdateSchema = z.object({
  token: z.string().min(20).max(200),
  ideaIds: z.array(z.string().uuid()).max(20),
  marketingConsent: z.boolean().optional(),
});

export const partnerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  organisation: z.string().trim().max(160).optional().or(z.literal('')),
  collaborationType: z.enum([
    'host',
    'instructor',
    'venue',
    'club',
    'sponsor',
    'idea',
    'other',
  ]),
  message: z.string().trim().min(10).max(4000),
  links: z.string().trim().max(1000).optional().or(z.literal('')),
  website: z.string().max(0).optional().or(z.literal('')),
});

export const suggestionSchema = z.object({
  name: z.string().trim().max(120).optional().or(z.literal('')),
  email: emailSchema.optional().or(z.literal('')),
  suggestion: z.string().trim().min(8).max(2000),
  website: z.string().max(0).optional().or(z.literal('')),
});

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}
