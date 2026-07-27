-- Portfolio content model, authorization, and storage policies.
-- This migration intentionally creates no professional seed content.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  summary text,
  category text,
  year smallint check (year is null or year between 1900 and 2200),
  role text,
  technologies text[] not null default '{}',
  client_name text,
  live_url text,
  repository_url text,
  video_url text,
  challenge text,
  process text,
  solution text,
  result text,
  metrics jsonb not null default '[]'::jsonb,
  confidentiality_status text not null default 'private'
    check (confidentiality_status in ('public', 'confidential', 'private')),
  featured boolean not null default false,
  published boolean not null default false,
  display_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.galleries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  description text,
  featured boolean not null default false,
  published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  storage_bucket text not null
    check (storage_bucket in ('projects', 'personal-gallery', 'video-posters', 'resume')),
  storage_path text not null,
  thumbnail_path text,
  media_type text not null
    check (media_type in ('image', 'video', 'poster', 'document')),
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  width integer not null default 1 check (width > 0),
  height integer not null default 1 check (height > 0),
  aspect_ratio numeric generated always as (width::numeric / nullif(height, 0)) stored,
  title text not null,
  caption text,
  alt_text text not null check (length(trim(alt_text)) > 0),
  tags text[] not null default '{}',
  category text not null default 'uncategorized',
  focal_x numeric not null default 0.5 check (focal_x between 0 and 1),
  focal_y numeric not null default 0.5 check (focal_y between 0 and 1),
  dominant_color text check (dominant_color is null or dominant_color ~ '^#[0-9A-Fa-f]{6}$'),
  featured boolean not null default false,
  published boolean not null default false,
  display_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (storage_bucket, storage_path)
);

create table public.project_media (
  project_id uuid not null references public.projects(id) on delete cascade,
  media_id uuid not null references public.media(id) on delete cascade,
  display_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (project_id, media_id)
);

create table public.gallery_media (
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  media_id uuid not null references public.media(id) on delete cascade,
  display_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (gallery_id, media_id)
);

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index projects_public_order_idx
  on public.projects (published, featured, display_order);
create index galleries_public_order_idx
  on public.galleries (published, featured, display_order);
create index media_public_order_idx
  on public.media (published, featured, display_order);
create index media_tags_idx on public.media using gin (tags);
create index project_media_order_idx on public.project_media (project_id, display_order);
create index gallery_media_order_idx on public.gallery_media (gallery_id, display_order);
create index profiles_admin_idx on public.profiles (is_admin) where is_admin = true;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();
create trigger galleries_set_updated_at before update on public.galleries
for each row execute function public.set_updated_at();
create trigger media_set_updated_at before update on public.media
for each row execute function public.set_updated_at();
create trigger settings_set_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and is_admin = true
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.galleries enable row level security;
alter table public.media enable row level security;
alter table public.project_media enable row level security;
alter table public.gallery_media enable row level security;
alter table public.site_settings enable row level security;

create policy "profiles: users can read self"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id or public.is_admin());

create policy "profiles: admins can update"
on public.profiles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "projects: public reads published"
on public.projects for select
to anon, authenticated
using (published = true or public.is_admin());

create policy "projects: admins insert"
on public.projects for insert
to authenticated
with check (public.is_admin());
create policy "projects: admins update"
on public.projects for update
to authenticated
using (public.is_admin())
with check (public.is_admin());
create policy "projects: admins delete"
on public.projects for delete
to authenticated
using (public.is_admin());

create policy "galleries: public reads published"
on public.galleries for select
to anon, authenticated
using (published = true or public.is_admin());

create policy "galleries: admins insert"
on public.galleries for insert
to authenticated
with check (public.is_admin());
create policy "galleries: admins update"
on public.galleries for update
to authenticated
using (public.is_admin())
with check (public.is_admin());
create policy "galleries: admins delete"
on public.galleries for delete
to authenticated
using (public.is_admin());

create policy "media: public reads published"
on public.media for select
to anon, authenticated
using (published = true or public.is_admin());

create policy "media: admins insert"
on public.media for insert
to authenticated
with check (public.is_admin() and created_by = (select auth.uid()));
create policy "media: admins update"
on public.media for update
to authenticated
using (public.is_admin())
with check (public.is_admin());
create policy "media: admins delete"
on public.media for delete
to authenticated
using (public.is_admin());

create policy "project media: public reads published links"
on public.project_media for select
to anon, authenticated
using (
  public.is_admin()
  or (
    exists (select 1 from public.projects p where p.id = project_id and p.published = true)
    and exists (select 1 from public.media m where m.id = media_id and m.published = true)
  )
);

create policy "project media: admins insert"
on public.project_media for insert
to authenticated
with check (public.is_admin());
create policy "project media: admins update"
on public.project_media for update
to authenticated
using (public.is_admin())
with check (public.is_admin());
create policy "project media: admins delete"
on public.project_media for delete
to authenticated
using (public.is_admin());

create policy "gallery media: public reads published links"
on public.gallery_media for select
to anon, authenticated
using (
  public.is_admin()
  or (
    exists (select 1 from public.galleries g where g.id = gallery_id and g.published = true)
    and exists (select 1 from public.media m where m.id = media_id and m.published = true)
  )
);

create policy "gallery media: admins insert"
on public.gallery_media for insert
to authenticated
with check (public.is_admin());
create policy "gallery media: admins update"
on public.gallery_media for update
to authenticated
using (public.is_admin())
with check (public.is_admin());
create policy "gallery media: admins delete"
on public.gallery_media for delete
to authenticated
using (public.is_admin());

create policy "settings: public reads published"
on public.site_settings for select
to anon, authenticated
using (published = true or public.is_admin());
create policy "settings: admins insert"
on public.site_settings for insert
to authenticated
with check (public.is_admin());
create policy "settings: admins update"
on public.site_settings for update
to authenticated
using (public.is_admin())
with check (public.is_admin());
create policy "settings: admins delete"
on public.site_settings for delete
to authenticated
using (public.is_admin());

grant select on public.projects, public.galleries, public.media,
  public.project_media, public.gallery_media, public.site_settings
to anon;
grant select, insert, update, delete on all tables in schema public
to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'projects',
    'projects',
    false,
    20971520,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'personal-gallery',
    'personal-gallery',
    false,
    20971520,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'thumbnails',
    'thumbnails',
    false,
    3145728,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'video-posters',
    'video-posters',
    false,
    157286400,
    array['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'resume',
    'resume',
    false,
    10485760,
    array['application/pdf']
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.can_read_storage_object(
  requested_bucket text,
  requested_path text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.media m
    where m.published = true
      and (
        (m.storage_bucket = requested_bucket and m.storage_path = requested_path)
        or (requested_bucket = 'thumbnails' and m.thumbnail_path = requested_path)
      )
  );
$$;

revoke all on function public.can_read_storage_object(text, text) from public;
grant execute on function public.can_read_storage_object(text, text) to anon, authenticated;

create policy "storage: public reads published objects"
on storage.objects for select
to anon, authenticated
using (
  public.is_admin()
  or public.can_read_storage_object(bucket_id, name)
);

create policy "storage: admins upload to own folder"
on storage.objects for insert
to authenticated
with check (
  public.is_admin()
  and bucket_id in ('projects', 'personal-gallery', 'thumbnails', 'video-posters', 'resume')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "storage: admins replace"
on storage.objects for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "storage: admins delete"
on storage.objects for delete
to authenticated
using (public.is_admin());
