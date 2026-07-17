// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static site (default output). Deployed to Cloudflare Pages.
// `site` is required for absolute canonical URLs + sitemap.
export default defineConfig({
  site: 'https://hintoday.com',
  integrations: [sitemap()],
  trailingSlash: 'ignore',
});
