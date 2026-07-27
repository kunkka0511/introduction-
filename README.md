# Editorial portfolio + Supabase studio

A production-oriented Astro 5 portfolio for Duvchindorj Onolt. The public experience uses chapter-based horizontal storytelling on desktop, a native vertical mobile layout, progressive Three.js, GSAP/ScrollTrigger, Lenis, Astro view transitions, and a protected Supabase content studio.

The authored fallback content is based on the supplied portfolio data and missionary testimony. It includes eight project and experience case studies, a dedicated testimony page, approved contact links, and local project photography. No unprovided metrics, employers, school name, or project dates are invented.

## Remaining personal content

The following items can be added later when they are available:

1. CV/resume file
2. LinkedIn profile
3. School name and study dates
4. Confirmed dates for individual projects
5. Any approved project metrics or testimonials

## Local setup

Requirements: Node.js 22.12 or newer, npm, and a Supabase project.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set these values in `.env`:

```dotenv
PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your-anon-key
PUBLIC_SITE_URL=http://127.0.0.1:4321
```

The service-role key is deliberately not used by the app and must never be exposed to the browser.

## Supabase

1. Install or use the Supabase CLI and link the project.
2. Apply `supabase/migrations/202607230001_portfolio.sql`.
3. Create the administrator in Supabase Auth. Public signup is expected to remain disabled.
4. Promote only the intended account:

```sql
update public.profiles
set is_admin = true
where email = 'your-admin-email@example.com';
```

5. Sign in at `/studio`.

The migration creates:

- `profiles`, `projects`, `galleries`, `media`, `project_media`, `gallery_media`, and `site_settings`
- private `projects`, `personal-gallery`, `thumbnails`, `video-posters`, and `resume` storage buckets
- public read policies for published records only
- administrator-only write policies
- object policies that expose only files referenced by published media
- indexes, timestamps, file constraints, focal points, ordering, and publishing fields

Uploads travel directly from the authenticated browser to Supabase Storage, avoiding Vercel function body limits. The app validates MIME type, size, ownership path, required alt text, and metadata before registering each object. Images receive browser-generated WebP thumbnails. Files support upload progress, retries, replacement, ordering, publishing, and confirmed deletion.

## Studio workflow

- Create and edit complete project case studies
- Create and edit galleries
- Drop or choose multiple files
- Enter title and required alt text for each queued file
- Assign media to a project or gallery
- Choose focal point, tags, category, cover state, and publish state
- Drag media to reorder
- Replace or safely delete media
- Edit personal identity, skills/services, about/experience, and opportunity topics
- Review the published site in the live preview

Draft rows and private storage objects are not publicly readable.

## Validation

```powershell
npm run check
npm run build
```

Reduced-motion mode disables Lenis, role cycling, WebGL motion, horizontal pinning, and reveal animations while keeping the complete document available. WebGL is dynamically loaded, capped to a 1.5 device pixel ratio, rendered on demand, paused while hidden, and fully disposed after Astro route transitions.

## Vercel deployment

1. Import the repository in Vercel.
2. Keep the detected Astro build command: `npm run build`.
3. Add the three public environment values from `.env.example`.
4. Add the Vercel production origin to Supabase Auth redirect URLs.
5. Deploy.

The official Astro Vercel adapter is configured for server rendering. Public pages use short CDN caching with stale-while-revalidate, while `/studio` and `/api` are always private and uncached. Sitemap, robots rules, canonical metadata, structured data, Open Graph artwork, a custom 404 page, and responsive media behavior are included.
