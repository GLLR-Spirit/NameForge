/* NameForge offline resilience and repeat-visit asset cache.
 * Hashed Vite assets are immutable by filename; HTML always revalidates first.
 */
const STATIC_CACHE = 'nameforge-static-v2';
const PAGE_CACHE = 'nameforge-pages-v2';
const MAX_PAGE_CACHE_ENTRIES = 60;
const HASHED_ASSET = /\/assets\/.+-[a-z0-9_-]{8,}\.(?:js|css|woff2?|png|jpe?g|webp|avif|svg)$/i;

function isCacheableResponse(response) {
  if (!response || !response.ok || response.type !== 'basic') return false;
  const cacheControl = (response.headers.get('cache-control') || '').toLowerCase();
  if (cacheControl.includes('no-store') || cacheControl.includes('private')) return false;
  return true;
}

function isExpectedAssetMime(pathname, contentType) {
  const pathLower = String(pathname || '').toLowerCase();
  const mime = (contentType || '').toLowerCase().split(';')[0].trim();
  if (!mime || mime === 'text/html' || mime === 'application/xhtml+xml') return false;
  if (pathLower.endsWith('.js')) return mime.includes('javascript') || mime.includes('ecmascript');
  if (pathLower.endsWith('.css')) return mime === 'text/css';
  if (pathLower.endsWith('.svg')) return mime === 'image/svg+xml';
  if (pathLower.endsWith('.avif')) return mime === 'image/avif';
  if (pathLower.endsWith('.webp')) return mime === 'image/webp';
  if (pathLower.endsWith('.png')) return mime === 'image/png';
  if (/\.jpe?g$/.test(pathLower)) return mime === 'image/jpeg';
  if (/\.woff2?$/.test(pathLower)) return mime.startsWith('font/') || mime === 'application/octet-stream' || mime.includes('woff');
  return false;
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const toDelete = keys.slice(0, keys.length - maxEntries);
  await Promise.all(toDelete.map((key) => cache.delete(key)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => (key.startsWith('nameforge-static-') && key !== STATIC_CACHE)
        || (key.startsWith('nameforge-pages-') && key !== PAGE_CACHE))
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  // HTML is network-first so deployments and translated metadata are not pinned
  // behind an old cached document. The last successful page is the offline fallback.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(PAGE_CACHE);
      try {
        const response = await fetch(request);
        const contentType = (response.headers.get('content-type') || '').toLowerCase();
        if (isCacheableResponse(response) && contentType.startsWith('text/html')) {
          await cache.put(request, response.clone());
          await trimCache(cache, MAX_PAGE_CACHE_ENTRIES);
        }
        return response;
      } catch {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }

  // Vite content-hashed assets are safe to cache-first only when the server returns
  // the expected non-HTML asset MIME type (prevents SPA fallback cache poisoning).
  if (!url.search && HASHED_ASSET.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (isCacheableResponse(response) && isExpectedAssetMime(url.pathname, response.headers.get('content-type'))) {
        await cache.put(request, response.clone());
      }
      return response;
    })());
  }
});
