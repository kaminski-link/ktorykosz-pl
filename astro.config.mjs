import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://ktorykosz.pl',
  trailingSlash: 'always',
  build: { format: 'directory' },
  prefetch: false,
});
