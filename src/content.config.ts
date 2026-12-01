import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * コンテンツ台帳のスキーマ。
 * - Activity を親とし、取り組み（initiatives）・活動記録（records）・成果物（outputs）を内包する。
 * - Story → Activity、Activity → Location / Image の関連は ID 参照のみで持ち、同じ情報を複数ファイルに書かない。
 * - 公開されるのは draft: false かつ verificationStatus: verified のものだけ（src/lib/content.ts）。
 */

const tag = z.enum(['agriculture', 'community', 'creative', 'fieldwork']);
const activityType = z.enum(['official', 'collaborative', 'related']);
const verification = z.enum(['verified', 'pending']);

const source = z.object({
  label: z.string(),
  url: z.url(),
  note: z.string().optional(),
});

const activities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/activities' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().optional(),
    fiscalYears: z.array(z.number().int()).min(1),
    date: z.coerce.date().nullable().default(null),
    period: z.string().optional(),
    tags: z.array(tag).default([]),
    summary: z.string(),
    organization: z.string(),
    activityType,
    verificationStatus: verification,
    sources: z.array(source).default([]),
    locations: z.array(reference('locations')).default([]),
    images: z.array(reference('images')).default([]),
    cover: reference('images').optional(),
    initiatives: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          tags: z.array(tag).default([]),
          body: z.string(),
          locations: z.array(reference('locations')).default([]),
          images: z.array(reference('images')).default([]),
          sources: z.array(source).default([]),
        }),
      )
      .default([]),
    records: z
      .array(
        z.object({
          fiscalYear: z.number().int(),
          label: z.string(),
          period: z.string().optional(),
          summary: z.string(),
          sources: z.array(source).default([]),
        }),
      )
      .default([]),
    outputs: z
      .array(
        z.object({
          title: z.string(),
          kind: z.string(),
          description: z.string(),
          url: z.url().optional(),
          sources: z.array(source).default([]),
        }),
      )
      .default([]),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    draft: z.boolean().default(true),
  }),
});

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.object({
    title: z.string(),
    publishedAt: z.coerce.date(),
    fiscalYear: z.number().int(),
    summary: z.string(),
    sourceUrl: z.url(),
    author: z.string().optional(),
    categories: z.array(z.string()).default([]),
    activityType,
    subject: z.string(),
    relatedActivities: z.array(reference('activities')).default([]),
    images: z.array(reference('images')).default([]),
    verificationStatus: verification,
    draft: z.boolean().default(true),
  }),
});

const locations = defineCollection({
  loader: file('src/data/locations.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    kind: z.enum(['activity-site', 'facility']),
    activityNote: z.string(),
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    sourceUrl: z.url(),
    coordinateSource: z.string(),
    evidenceUrl: z.url().optional(),
    verificationStatus: verification,
  }),
});

const images = defineCollection({
  loader: file('src/data/images.json'),
  schema: z.object({
    id: z.string(),
    original: z.string(),
    path: z.string(),
    alt: z.string(),
    caption: z.string(),
    capturedAt: z.string(),
    credit: z.string(),
    source: z.enum(['user-provided', 'external']),
    license: z.string(),
    publicationApproved: z.boolean(),
    containsPeople: z.boolean(),
    width: z.number().int(),
    height: z.number().int(),
    sizes: z.array(z.number().int()),
  }),
});

export const collections = { activities, stories, locations, images };
