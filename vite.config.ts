import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const HERO_IMAGE_SIZES = '(min-width: 1280px) 525px, (min-width: 1024px) 40vw, calc(100vw - 2rem)';

function preloadHeroLcpImage(): Plugin {
  let base = '/';
  return {
    name: 'nameforge-preload-hero-lcp',
    apply: 'build',
    configResolved(config) {
      base = config.base || '/';
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle) return html;
        const collect = (ext: 'avif' | 'webp' | 'jpg') => {
          const items: { width: number; fileName: string }[] = [];
          const re = new RegExp(`atelier-library-(480|768|1100)-[^/]+\\.${ext}$`);
          for (const [fileName] of Object.entries(bundle)) {
            const match = fileName.match(re);
            if (match) items.push({ width: Number(match[1]), fileName });
          }
          items.sort((a, b) => a.width - b.width);
          return items;
        };
        const prefix = base.endsWith('/') ? base : `${base}/`;
        const avif = collect('avif');
        const webp = collect('webp');
        const jpg = collect('jpg');
        if (!avif.length) return html;
        const toSrcSet = (list: { width: number; fileName: string }[]) =>
          list.map((c) => `${prefix}${c.fileName} ${c.width}w`).join(', ');
        const avifSet = toSrcSet(avif);
        const webpSet = toSrcSet(webp);
        const jpgSet = toSrcSet(jpg);
        const jpgFallback = jpg.find((x) => x.width === 768) || jpg[0];

        const updatedHtml = html.replace(
          '<!--NF_HERO_PICTURE_PLACEHOLDER-->',
          `<picture class="nf-shell-pic">` +
            `<source type="image/avif" srcset="${avifSet}" sizes="${HERO_IMAGE_SIZES}" />` +
            (webp.length ? `<source type="image/webp" srcset="${webpSet}" sizes="${HERO_IMAGE_SIZES}" />` : '') +
            `<img src="${jpgFallback ? `${prefix}${jpgFallback.fileName}` : `${prefix}${avif[0].fileName}`}"` +
            (jpg.length ? ` srcset="${jpgSet}" sizes="${HERO_IMAGE_SIZES}"` : '') +
            ` width="1100" height="614" alt="" aria-hidden="true" loading="eager" decoding="async" fetchpriority="high" />` +
          `</picture>`
        );

        return {
          html: updatedHtml,
          tags: [
            {
              tag: 'link',
              attrs: {
                rel: 'preload',
                as: 'image',
                type: 'image/avif',
                imagesrcset: avifSet,
                imagesizes: HERO_IMAGE_SIZES,
                fetchpriority: 'high',
              },
              injectTo: 'head',
            },
          ],
        };
      },
    },
  };
}

// Cloudflare Pages serves the app at the domain root. Absolute asset paths keep
// direct navigation to nested clean routes from resolving assets under that route.
 // GitHub Pages builds override this with --base=./.
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadHeroLcpImage()],
  base: '/',
  server: {
    host: process.env.VITE_DEV_HOST || '127.0.0.1',
    port: 3000,
    strictPort: true,
    ...(process.env.VITE_ALLOWED_HOSTS
      ? {
          allowedHosts: process.env.VITE_ALLOWED_HOSTS.split(',')
            .map((h) => h.trim())
            .filter(Boolean),
        }
      : {}),
  },
  preview: {
    host: process.env.VITE_DEV_HOST || '127.0.0.1',
    port: 3000,
    strictPort: true,
  },
  build: {
    // Browser bundles remain inspectable; do not publish source maps.
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('src/i18n/extraLanguages')) {
            return 'i18n-extra';
          }
          // Large editorial/translation tables change rarely: split them so browsers cache them
          // separately from the application code. Leave localizedFaq ungrouped so HomeView loads
          // it strictly when scrolling near the FAQ section.
          if (id.includes('src/i18n/generatorTitles')) {
            return 'i18n-gen-titles';
          }
          if (id.includes('src/i18n/generatorContent')) {
            return 'i18n-gen-content';
          }
          if (id.includes('src/i18n/enhancementsLabels')) {
            return 'i18n-enhancements';
          }
          if (
            id.includes('src/i18n/reportMessages') ||
            id.includes('src/i18n/nameIntelligenceExtras')
          ) {
            return 'i18n-analysis-reports';
          }
          if (
            id.includes('src/data/generatorsBatch') ||
            id.includes('src/data/gamingAndSystemsGenerators')
          ) {
            return 'generators-batches';
          }
        },
      },
    },
  },
});
