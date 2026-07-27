// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.PUBLIC_SITE_URL || 'https://example.com';

export default defineConfig({
  site,
  output: 'server',
  adapter: vercel(),
  integrations: [sitemap()],
  prefetch: true,
  vite: {
    // Tailwind 4 ships Vite 7 types while Astro 5 embeds Vite 6. Runtime APIs are compatible.
    // @ts-expect-error -- package-level Vite type duplication only
    plugins: [tailwindcss()],
  },
});
