import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { ROUTE_CONFIGS, getCanonicalUrl } from './src/data/seoRoutes';
import { buildStructuredDataJson } from './src/utils/seo';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const PRODUCTION_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";

function injectProductionCsp(html: string): string {
  if (/http-equiv=["']Content-Security-Policy["']/i.test(html)) {
    return html;
  }

  const cspTag = `<meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />`;

  if (/<\/head>/i.test(html)) {
    return html.replace(
      /<\/head>/i,
      `    ${cspTag}\n  </head>`
    );
  }

  return html;
}

function gvxStaticRoutesPlugin(): Plugin {
  let outDir = 'dist';

  return {
    name: 'gvx-static-routes-seo',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    closeBundle() {
      const distRoot = resolve(process.cwd(), outDir);
      const rootHtmlPath = resolve(distRoot, 'index.html');
      let templateHtml = '';
      try {
        templateHtml = readFileSync(rootHtmlPath, 'utf-8');
      } catch {
        return;
      }

      const hardenedRootHtml = injectProductionCsp(templateHtml);
      writeFileSync(rootHtmlPath, hardenedRootHtml, 'utf-8');

      // Emit a 404.html fallback copy at dist root for static hosts
      writeFileSync(resolve(distRoot, '404.html'), hardenedRootHtml, 'utf-8');

      for (const route of ROUTE_CONFIGS) {
        if (route.path === '/') continue;

        const cleanRel = route.path.replace(/^\/+|\/+$/g, '');
        const segments = cleanRel.split('/').filter(Boolean);
        const depthPrefix = '../'.repeat(segments.length);

        const canonicalUrl = getCanonicalUrl(route.id);
        const safeTitle = escapeHtmlAttr(route.title);
        const safeDesc = escapeHtmlAttr(route.description);
        const ldJson = buildStructuredDataJson(route);

        const html = hardenedRootHtml
          // Adjust relative asset & icon references for subdirectory depth
          .replace(/(["'])\.\/assets\//g, (_, quote: string) => `${quote}${depthPrefix}assets/`)
          .replace(/(["'])\.\/favicon\.svg/g, (_, quote: string) => `${quote}${depthPrefix}favicon.svg`)
          // Replace route-specific SEO tags in static HTML head using callback replacers
          .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`)
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
            () => `<link rel="canonical" href="${canonicalUrl}" />`
          )
          .replace(
            /<meta\s+name="description"[\s\S]*?content="[^"]*"[\s\S]*?\/?>/i,
            () => `<meta\n      name="description"\n      content="${safeDesc}"\n    />`
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:url" content="${canonicalUrl}" />`
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+property="og:description"[\s\S]*?content="[^"]*"[\s\S]*?\/?>/i,
            () => `<meta\n      property="og:description"\n      content="${safeDesc}"\n    />`
          )
          .replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="twitter:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"[\s\S]*?\/?>/i,
            () => `<meta\n      name="twitter:description"\n      content="${safeDesc}"\n    />`
          )
          .replace(
            /<script\s+type="application\/ld\+json"\s+id="gvx-structured-data">[\s\S]*?<\/script>/i,
            () => `<script type="application/ld+json" id="gvx-structured-data">${ldJson}</script>`
          );

        const targetFile = resolve(distRoot, cleanRel, 'index.html');
        mkdirSync(dirname(targetFile), { recursive: true });
        writeFileSync(targetFile, html, 'utf-8');
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), gvxStaticRoutesPlugin()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  build: {
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three-vendor';
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) {
            return 'motion-vendor';
          }
        },
      },
    },
  },
});
