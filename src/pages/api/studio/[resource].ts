import type { APIRoute } from 'astro';
import { z } from 'zod';
import { assertSameOrigin, json, requireAdmin } from '../../../lib/studio';

const resourceNames = ['projects', 'galleries', 'media', 'site_settings'] as const;
type ResourceName = (typeof resourceNames)[number];

const nullableUrl = z.union([z.string().url(), z.literal(''), z.null()]).transform((value) => value || null);
const nullableText = z.union([z.string(), z.null()]).transform((value) => value || null);

const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1).max(180),
  summary: nullableText.optional(),
  category: nullableText.optional(),
  year: z.number().int().min(1900).max(2200).nullable().optional(),
  role: nullableText.optional(),
  technologies: z.array(z.string().max(80)).max(40).default([]),
  client_name: nullableText.optional(),
  live_url: nullableUrl.optional(),
  repository_url: nullableUrl.optional(),
  video_url: nullableUrl.optional(),
  challenge: nullableText.optional(),
  process: nullableText.optional(),
  solution: nullableText.optional(),
  result: nullableText.optional(),
  metrics: z.array(z.object({ label: z.string().max(80), value: z.string().max(80) })).max(20).default([]),
  confidentiality_status: z.enum(['public', 'confidential', 'private']).default('private'),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  display_order: z.number().int().min(0).default(0),
  seo_title: nullableText.optional(),
  seo_description: nullableText.optional(),
});

const gallerySchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1).max(180),
  description: nullableText.optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  display_order: z.number().int().min(0).default(0),
});

const mediaPatchSchema = z.object({
  title: z.string().min(1).max(180).optional(),
  caption: nullableText.optional(),
  alt_text: z.string().min(1).max(500).optional(),
  tags: z.array(z.string().max(80)).max(40).optional(),
  category: z.string().min(1).max(100).optional(),
  focal_x: z.number().min(0).max(1).optional(),
  focal_y: z.number().min(0).max(1).optional(),
  dominant_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).nullable().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  display_order: z.number().int().min(0).optional(),
});

const settingSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.record(z.string(), z.unknown()),
  published: z.boolean().default(false),
});

const schemaFor = (resource: ResourceName) => {
  if (resource === 'projects') return projectSchema;
  if (resource === 'galleries') return gallerySchema;
  if (resource === 'media') return mediaPatchSchema;
  return settingSchema;
};

const getResource = (value: string | undefined): ResourceName | null =>
  resourceNames.includes(value as ResourceName) ? value as ResourceName : null;

export const GET: APIRoute = async (context) => {
  const resource = getResource(context.params.resource);
  if (!resource) return json({ error: 'Unknown resource.' }, { status: 404 });
  const auth = await requireAdmin(context);
  if (auth.response) return auth.response;

  const id = new URL(context.request.url).searchParams.get('id');
  let query = auth.supabase.from(resource).select('*');
  if (id) query = query.eq(resource === 'site_settings' ? 'key' : 'id', id);
  else if (resource !== 'site_settings') query = query.order('display_order').limit(250);
  else query = query.order('key').limit(250);

  const { data, error } = await query;
  if (error) return json({ error: error.message }, { status: 400 });
  return json({ data });
};

export const POST: APIRoute = async (context) => {
  if (!assertSameOrigin(context.request)) return json({ error: 'Invalid request origin.' }, { status: 403 });
  const resource = getResource(context.params.resource);
  if (!resource) return json({ error: 'Unknown resource.' }, { status: 404 });
  const auth = await requireAdmin(context);
  if (auth.response) return auth.response;

  const raw = await context.request.json();
  const parsed = schemaFor(resource).safeParse(raw);
  if (!parsed.success) return json({ error: 'Validation failed.', issues: parsed.error.flatten() }, { status: 422 });

  const { data, error } = await auth.supabase
    .from(resource)
    .insert(parsed.data as never)
    .select()
    .single();
  if (error) return json({ error: error.message }, { status: 400 });
  return json({ data }, { status: 201 });
};

export const PATCH: APIRoute = async (context) => {
  if (!assertSameOrigin(context.request)) return json({ error: 'Invalid request origin.' }, { status: 403 });
  const resource = getResource(context.params.resource);
  if (!resource) return json({ error: 'Unknown resource.' }, { status: 404 });
  const auth = await requireAdmin(context);
  if (auth.response) return auth.response;

  const raw = await context.request.json();
  const reorder = z.object({
    items: z.array(z.object({ id: z.string().uuid(), display_order: z.number().int().min(0) })).max(250),
  }).safeParse(raw);

  if (reorder.success && resource !== 'site_settings') {
    const results = await Promise.all(reorder.data.items.map((item) =>
      auth.supabase.from(resource).update({ display_order: item.display_order }).eq('id', item.id)
    ));
    const failed = results.find((result) => result.error);
    if (failed?.error) return json({ error: failed.error.message }, { status: 400 });
    return json({ data: reorder.data.items });
  }

  const envelope = z.object({
    id: z.string().min(1),
    data: z.unknown(),
  }).safeParse(raw);
  if (!envelope.success) return json({ error: 'Invalid update payload.' }, { status: 422 });
  const parsed = schemaFor(resource).partial().safeParse(envelope.data.data);
  if (!parsed.success) return json({ error: 'Validation failed.', issues: parsed.error.flatten() }, { status: 422 });

  const keyColumn = resource === 'site_settings' ? 'key' : 'id';
  const { data, error } = await auth.supabase
    .from(resource)
    .update(parsed.data as never)
    .eq(keyColumn, envelope.data.id)
    .select()
    .single();
  if (error) return json({ error: error.message }, { status: 400 });
  return json({ data });
};

export const DELETE: APIRoute = async (context) => {
  if (!assertSameOrigin(context.request)) return json({ error: 'Invalid request origin.' }, { status: 403 });
  const resource = getResource(context.params.resource);
  if (!resource) return json({ error: 'Unknown resource.' }, { status: 404 });
  const auth = await requireAdmin(context);
  if (auth.response) return auth.response;

  const parsed = z.object({ id: z.string().min(1), confirm: z.literal(true) }).safeParse(await context.request.json());
  if (!parsed.success) return json({ error: 'Explicit delete confirmation is required.' }, { status: 422 });

  const keyColumn = resource === 'site_settings' ? 'key' : 'id';
  if (resource === 'media') {
    const { data: media } = await auth.supabase
      .from('media')
      .select('storage_bucket, storage_path, thumbnail_path')
      .eq('id', parsed.data.id)
      .maybeSingle();
    if (media) {
      await auth.supabase.storage.from(media.storage_bucket).remove([media.storage_path]);
      if (media.thumbnail_path) await auth.supabase.storage.from('thumbnails').remove([media.thumbnail_path]);
    }
  }

  const { error } = await auth.supabase.from(resource).delete().eq(keyColumn, parsed.data.id);
  if (error) return json({ error: error.message }, { status: 400 });
  return json({ data: { id: parsed.data.id } });
};
