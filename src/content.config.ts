import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const optionalString = z
  .string()
  .nullable()
  .optional()
  .transform((v) => {
    const trimmed = v?.trim();
    return trimmed ? trimmed : undefined;
  });

const dateString = z
  .union([z.string(), z.date()])
  .transform((val) => {
    if (val instanceof Date) {
      return val.toISOString().slice(0, 10);
    }
    return val.trim();
  });

const danceSchema = z.object({
  title: z.string().trim().min(1),
  demo_url: optionalString,
  level: optionalString,
});

const site = defineCollection({
  loader: glob({ pattern: 'site.{yaml,yml}', base: './src/data' }),
  schema: z.object({
    instructor_name: z.string().trim().default('Holly Baral'),
    class_photo: optionalString,
    bio: optionalString,
    location: optionalString,
    registration_url: optionalString,
    level_1a_note: optionalString,
    level_1b_note: optionalString,
    higher_level_url: optionalString,
    contact_email: optionalString,
    private_events_blurb: optionalString,
  }),
});

const weeks = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/data/weeks' }),
  schema: z.object({
    date: dateString,
    quarter: z.enum(['Winter', 'Spring', 'Summer', 'Fall']),
    session: z.string().trim().min(1),
    new_dance: danceSchema.nullable().optional(),
    review_dances: z
      .array(danceSchema)
      .nullable()
      .optional()
      .transform((v) => v ?? []),
    notes: optionalString,
  }),
});

const danceList = z
  .array(danceSchema)
  .nullable()
  .optional()
  .transform((v) => v ?? []);

const sessions = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/data/sessions' }),
  schema: z.object({
    title: z.string().trim().min(1),
    date: dateString,
    dances_1a: danceList,
    dances_1b: danceList,
    dances_1c: danceList,
    notes: optionalString,
    notes_url: optionalString,
  }),
});

const bestDances = defineCollection({
  loader: glob({ pattern: 'best-dances.{yaml,yml}', base: './src/data' }),
  schema: z.object({
    dances: z
      .array(danceSchema)
      .nullable()
      .optional()
      .transform((v) => v ?? []),
  }),
});

const conventions = defineCollection({
  loader: glob({ pattern: 'conventions.{yaml,yml}', base: './src/data' }),
  schema: z.object({
    events: z
      .array(
        z.object({
          name: z.string().trim().min(1),
          location: optionalString,
          dates: optionalString,
          url: optionalString,
        })
      )
      .nullable()
      .optional()
      .transform((v) => v ?? []),
  }),
});

export const collections = {
  site,
  weeks,
  sessions,
  bestDances,
  conventions,
};
