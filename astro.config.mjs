// @ts-check
import { defineConfig } from 'astro/config';
import bookingApiDev from './scripts/booking-api-dev.mjs';
import imageSitemap from './scripts/image-sitemap.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://studiodentisticofederzonigranata.it',
  integrations: [imageSitemap],
  redirects: {
    '/ortodonzia-adulti/': '/ortodonzia-allineatori-invisibili/',
    '/ortodonzia-bambini-adolescenti/': '/ortodonzia-allineatori-invisibili/',
    '/allineatori-trasparenti/': '/ortodonzia-allineatori-invisibili/',
    '/apparecchio-fisso/': '/ortodonzia-allineatori-invisibili/',
  },
  build: {
    inlineStylesheets: 'always',
  },
  vite: { plugins: [bookingApiDev()] },
});
