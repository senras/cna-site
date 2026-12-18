import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    status: z.enum(['published', 'draft', 'archived']).default('published'),
    published_at: z.coerce.string().optional(),
    title: z.string(),
    slug: z.string().optional(),
    category_slug: z.string().default('institucional'),
    is_pinned: z.boolean().default(false),
    cover_image_url: z.string().optional(),
    excerpt: z.string().default(''),
    locale: z.string().default('es'),
  }),
});

const courses = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/courses' }),
  schema: z.object({
    status: z.enum(['published', 'paused']).default('published'),
    sort: z.coerce.number().default(1),
    slug: z.string().optional(),
    symbol: z.string().default('文'),
    title: z.string(),
    levels: z.string().default(''),
    modality: z.string().default(''),
    schedule: z.string().default(''),
    summary: z.string().default(''),
  }),
});

const jdn = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/jdn' }),
  schema: z.object({
    year: z.coerce.number(),
    edition_roman: z.string().default(''),
    is_current: z.boolean().default(false),
    title: z.string(),
    description: z.string().default(''),
    registration_url: z.string().optional(),
    contact_email: z.string().default('jdn@centronikkei.org.ar'),
    banner_image_url: z.string().optional(),
    bases_pdf_url: z.string().optional(),
    laureates: z
      .array(
        z.object({
          area: z.string().default('Distinción'),
          name: z.string(),
        })
      )
      .default([]),
    photos: z
      .array(
        z.object({
          src: z.string(),
          caption: z.string().default(''),
        })
      )
      .default([]),
  }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/gallery' }),
  schema: z.object({
    slug: z.string().optional(),
    title: z.string(),
    year: z.coerce.number(),
    sort: z.coerce.number().default(1),
    photos: z
      .array(
        z.object({
          src: z.string(),
          caption: z.string().default(''),
        })
      )
      .default([]),
  }),
});

const board = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/board' }),
  schema: z.object({
    period_label: z.string(),
    is_current: z.boolean().default(false),
    needs_update_notice: z.boolean().default(false),
    group_photo_url: z.string().optional(),
    members: z
      .array(
        z.object({
          role: z.string(),
          full_name: z.string(),
          group: z.enum(['directiva', 'revisora']).default('directiva'),
        })
      )
      .default([]),
  }),
});

export const collections = {
  news,
  courses,
  jdn,
  gallery,
  board,
};
