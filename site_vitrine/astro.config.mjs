// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { validateProductConfig } from './src/config/validate.ts';

const validation = validateProductConfig();
if (!validation.ok) {
  throw new Error(`Configuration produit invalide:\n- ${validation.errors.join('\n- ')}`);
}

// https://astro.build/config
export default defineConfig({
  site: 'https://webhooky.fr',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Pages en noindex (audit qualité du 21/10/2026) : exclues du sitemap.
      filter: (page) => !page.includes('/solutions/'),
      changefreq: 'weekly',
      priority: 0.65,
      serialize(item) {
        const u = item.url.replace(/\/$/, '') || item.url;
        if (item.url === 'https://webhooky.fr/' || u === 'https://webhooky.fr') {
          item.priority = 1.0;
          item.changefreq = 'daily';
          return item;
        }
        if (u.endsWith('/tarifs')) {
          item.priority = 0.95;
          item.changefreq = 'weekly';
          return item;
        }
        if (
          u.endsWith('/tarifs') ||
          u.endsWith('/contact') ||
          u.endsWith('/fonctionnalites') ||
          u.endsWith('/integrations')
        ) {
          item.priority = 0.85;
          item.changefreq = 'weekly';
          return item;
        }
        if (
          u.endsWith('/mentions-legales') ||
          u.endsWith('/politique-confidentialite') ||
          u.endsWith('/cgu') ||
          u.endsWith('/cgv')
        ) {
          item.priority = 0.4;
          item.changefreq = 'monthly';
          return item;
        }
        if (u.includes('/integrations/') || u.includes('/blog/') || u.includes('/comparatif/')) {
          item.priority = 0.75;
          item.changefreq = 'monthly';
          return item;
        }
        return item;
      },
    }),
  ],
});
