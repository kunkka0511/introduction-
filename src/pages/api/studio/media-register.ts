import type { APIRoute } from 'astro';
import { z } from 'zod';
import { assertSameOrigin, json, requireAdmin } from '../../../lib/studio';

const allowedMimes: Record<string, { kind: 'image' | 'video' | 'document'; max: number }> = {
  'image/jpeg': { kind: 'image', max: 20 * 1024 * 1024 },
  'image/png': { kind: 'image', max: 20 * 1024 * 1024 },
  'image/webp': { kind: 'image', max: 20 * 1024 * 1024 },
  'image/avif': { kind: 'image', max: 20 * 1024 * 1024 },
  'video/mp4': { kind: 'video', max: 150 * 1024 * 1024 },
  'video/webm': { kind: 'video', max: 150 * 1024 * 1024 },
  'application/pdf': { kind: 'document', max: 10 * 1024 * 1024 },
};

const schema = z.object({
  storageBucket: z.enum(['projects', 'personal-gallery', 'video-posters', 'resume']),
  storagePath: z.string().min(1).max(800),
  thumbnailPath: z.string().min(1).max(800).nullable(),
  mimeType: z.string().min(1).max(120),
  fileSize: z.number().int().positive(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  title: z.string().min(1).max(180),
  altText: z.string().min(1).max(500),
  caption: z.string().max(1000).nullable(),
  tags: z.array(z.string().max(80)).max(40),
  category: z.string().min(1).max(100),
  focalX: z.number().min(0).max(1),
  focalY: z.number().min(0).max(1),
  dominantColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  featured: z.boolean(),
  published: z.boolean(),
  projectId: z.string().uuid().nullable(),
  galleryId: z.string().uuid().nullable(),
  replaceId: z.string().uuid().nullable(),
});

export const POST: APIRoute = async (context) => {
  if (!assertSameOrigin(context.request)) return json({ error: 'Invalid request origin.' }, { status: 403 });
  const auth = await requireAdmin(context);
  if (auth.response) return auth.response;

  const parsed = schema.safeParse(await context.request.json());
  if (!parsed.success) return json({ error: 'Invalid media metadata.', issues: parsed.error.flatten() }, { status: 422 });
  const input = parsed.data;
  const rule = allowedMimes[input.mimeType];
  if (!rule || input.fileSize > rule.max) return json({ error: 'Unsupported file type or size.' }, { status: 415 });
  if (!input.storagePath.startsWith(`${auth.user.id}/`)) {
    return json({ error: 'Invalid storage path.' }, { status: 403 });
  }
  if (input.thumbnailPath && !input.thumbnailPath.startsWith(`${auth.user.id}/`)) {
    return json({ error: 'Invalid thumbnail path.' }, { status: 403 });
  }
  if (input.storageBucket === 'resume' && rule.kind !== 'document') {
    return json({ error: 'Resume storage accepts PDF documents only.' }, { status: 415 });
  }

  const record = {
    storage_bucket: input.storageBucket,
    storage_path: input.storagePath,
    thumbnail_path: input.thumbnailPath,
    media_type: rule.kind,
    mime_type: input.mimeType,
    file_size: input.fileSize,
    width: input.width,
    height: input.height,
    title: input.title,
    caption: input.caption,
    alt_text: input.altText,
    tags: input.tags,
    category: input.category,
    focal_x: input.focalX,
    focal_y: input.focalY,
    dominant_color: input.dominantColor,
    featured: input.featured,
    published: input.published,
    created_by: auth.user.id,
  };

  let mediaId = input.replaceId;
  let oldMedia: { storage_bucket: string; storage_path: string; thumbnail_path: string | null } | null = null;
  if (mediaId) {
    const { data } = await auth.supabase.from('media')
      .select('storage_bucket, storage_path, thumbnail_path').eq('id', mediaId).maybeSingle();
    oldMedia = data;
    const { error } = await auth.supabase.from('media').update(record).eq('id', mediaId);
    if (error) return json({ error: error.message }, { status: 400 });
  } else {
    const { data, error } = await auth.supabase.from('media').insert(record).select('id').single();
    if (error) return json({ error: error.message }, { status: 400 });
    mediaId = data.id;
  }

  if (input.projectId) {
    await auth.supabase.from('project_media').upsert({
      project_id: input.projectId, media_id: mediaId, display_order: 0, is_cover: input.featured,
    });
  }
  if (input.galleryId) {
    await auth.supabase.from('gallery_media').upsert({
      gallery_id: input.galleryId, media_id: mediaId, display_order: 0, is_cover: input.featured,
    });
  }

  if (oldMedia) {
    await auth.supabase.storage.from(oldMedia.storage_bucket).remove([oldMedia.storage_path]);
    if (oldMedia.thumbnail_path) await auth.supabase.storage.from('thumbnails').remove([oldMedia.thumbnail_path]);
  }

  const { data } = await auth.supabase.from('media').select('*').eq('id', mediaId).single();
  return json({ data }, { status: 201 });
};
