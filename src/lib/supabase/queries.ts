import type { SupabaseClient } from '@supabase/supabase-js';
import type { Gallery, MediaItem, Project, SiteIdentity } from '../../types/content';

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string | null;
  year: number | null;
  role: string | null;
  technologies: string[] | null;
  client_name: string | null;
  live_url: string | null;
  repository_url: string | null;
  video_url: string | null;
  challenge: string | null;
  process: string | null;
  solution: string | null;
  result: string | null;
  metrics: Array<{ label: string; value: string }> | null;
  confidentiality_status: 'public' | 'confidential' | 'private';
  featured: boolean;
  published: boolean;
  display_order: number;
  project_media?: Array<{
    display_order: number;
    media: MediaRow | MediaRow[] | null;
  }>;
};

type MediaRow = {
  id: string;
  storage_bucket: string;
  storage_path: string;
  thumbnail_path: string | null;
  media_type: 'image' | 'video' | 'poster' | 'document';
  width: number;
  height: number;
  aspect_ratio: number;
  title: string;
  caption: string | null;
  alt_text: string;
  tags: string[];
  category: string;
  focal_x: number;
  focal_y: number;
  dominant_color: string | null;
  featured: boolean;
  published: boolean;
  display_order: number;
};

const mediaFromRow = (row: MediaRow): MediaItem => ({
  id: row.id,
  storageBucket: row.storage_bucket,
  storagePath: row.storage_path,
  thumbnailPath: row.thumbnail_path,
  mediaType: row.media_type,
  width: row.width,
  height: row.height,
  aspectRatio: row.aspect_ratio,
  title: row.title,
  caption: row.caption,
  alt: row.alt_text,
  tags: row.tags ?? [],
  category: row.category,
  focalPoint: { x: row.focal_x, y: row.focal_y },
  dominantColor: row.dominant_color ?? '#242424',
  featured: row.featured,
  state: row.published ? 'published' : 'draft',
  displayOrder: row.display_order,
});

const projectFromRow = (row: ProjectRow): Project => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  summary: row.summary ?? '',
  category: row.category ?? '',
  year: row.year,
  role: row.role ?? '',
  technologies: row.technologies ?? [],
  clientName: row.client_name,
  liveUrl: row.live_url,
  repositoryUrl: row.repository_url,
  videoUrl: row.video_url,
  challenge: row.challenge ?? '',
  process: row.process ?? '',
  solution: row.solution ?? '',
  result: row.result ?? '',
  metrics: row.metrics ?? [],
  confidentialityStatus: row.confidentiality_status,
  featured: row.featured,
  state: row.published ? 'published' : 'draft',
  displayOrder: row.display_order,
  media: (row.project_media ?? [])
    .flatMap((item) => (Array.isArray(item.media) ? item.media : item.media ? [item.media] : []))
    .map(mediaFromRow)
    .sort((a, b) => a.displayOrder - b.displayOrder),
});

const projectSelect = `
  id, slug, title, summary, category, year, role, technologies, client_name,
  live_url, repository_url, video_url, challenge, process, solution, result,
  metrics, confidentiality_status, featured, published, display_order,
  project_media(display_order, media(*))
`;

export const getPublishedProjects = async (supabase: SupabaseClient) => {
  const { data, error } = await supabase
    .from('projects')
    .select(projectSelect)
    .eq('published', true)
    .eq('featured', true)
    .order('display_order')
    .limit(6);

  if (error) throw error;
  return ((data ?? []) as unknown as ProjectRow[]).map(projectFromRow);
};

export const getPublishedProject = async (supabase: SupabaseClient, slug: string) => {
  const { data, error } = await supabase
    .from('projects')
    .select(projectSelect)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) throw error;
  return data ? projectFromRow(data as unknown as ProjectRow) : null;
};

export const getPublishedGallery = async (
  supabase: SupabaseClient,
  slug: string,
  page = 1,
  pageSize = 24,
): Promise<{ gallery: Gallery | null; hasMore: boolean }> => {
  const from = Math.max(0, (page - 1) * pageSize);
  const to = from + pageSize;
  const { data, error } = await supabase
    .from('galleries')
    .select(`
      id, slug, title, description, published, display_order,
      gallery_media(display_order, media(*))
    `)
    .eq('slug', slug)
    .eq('published', true)
    .order('display_order', { referencedTable: 'gallery_media' })
    .range(from, to, { referencedTable: 'gallery_media' })
    .maybeSingle();

  if (error) throw error;
  if (!data) return { gallery: null, hasMore: false };

  const row = data as unknown as {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    published: boolean;
    display_order: number;
    gallery_media: Array<{ display_order: number; media: MediaRow | MediaRow[] | null }>;
  };
  const media = row.gallery_media
    .flatMap((item) => (Array.isArray(item.media) ? item.media : item.media ? [item.media] : []))
    .map(mediaFromRow)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return {
    gallery: {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description ?? '',
      state: row.published ? 'published' : 'draft',
      displayOrder: row.display_order,
      media: media.slice(0, pageSize),
    },
    hasMore: media.length > pageSize,
  };
};

export const getPublicMediaUrl = (
  supabase: SupabaseClient,
  bucket: string,
  path: string | null,
) => {
  if (!path) return null;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
};

export const getSignedMediaUrl = async (
  supabase: SupabaseClient,
  media: MediaItem,
  expiresIn = 3600,
) => {
  const bucket = media.thumbnailPath ? 'thumbnails' : media.storageBucket;
  const path = media.thumbnailPath ?? media.storagePath;
  if (!path) return null;

  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) return null;
  return data.signedUrl;
};

export const getPublishedSiteSettings = async (supabase: SupabaseClient) => {
  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value')
    .eq('published', true);

  if (error) throw error;
  return Object.fromEntries((data ?? []).map((item) => [item.key, item.value])) as Record<string, unknown>;
};

export const mergeIdentitySetting = (
  fallback: SiteIdentity,
  setting: unknown,
): SiteIdentity => {
  if (!setting || typeof setting !== 'object' || Array.isArray(setting)) return fallback;
  const value = setting as Partial<SiteIdentity>;
  return {
    ...fallback,
    ...value,
    rolePhrases: Array.isArray(value.rolePhrases)
      ? value.rolePhrases.filter((item): item is string => typeof item === 'string').slice(0, 4)
      : fallback.rolePhrases,
  };
};
