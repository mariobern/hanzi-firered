const CACHE_NAME = 'hanzi-firered-v13';
const SHELL_URLS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './audio/index.json'];

function extractShellAssetUrls(htmlText, baseUrl) {
  const urls = new Set();
  const rx = /(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/gi;
  let m;
  while ((m = rx.exec(htmlText)) !== null) {
    try {
      const resolved = new URL(m[1], baseUrl);
      if (resolved.origin === self.location.origin) {
        urls.add(resolved.href);
      }
    } catch {
      // ignore malformed URL
    }
  }
  return [...urls];
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(SHELL_URLS);
        // Also precache hashed Vite JS/CSS bundles referenced by index.html so cold-install Airplane Mode never fails!
        try {
          const indexUrl = new URL('./index.html', self.registration.scope).href;
          const indexResp = (await cache.match(indexUrl)) || (await fetch(indexUrl));
          if (indexResp && indexResp.ok) {
            const html = await indexResp.clone().text();
            const assetUrls = extractShellAssetUrls(html, indexUrl);
            if (assetUrls.length > 0) {
              await cache.addAll(assetUrls);
            }
          }
        } catch {
          // Best-effort shell bundle precache
        }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function respondWithRange(req, cached) {
  const rangeHeader = req.headers.get('range');
  if (!rangeHeader) return cached;

  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return cached;

  const buf = await cached.arrayBuffer();
  const total = buf.byteLength;
  const startStr = match[1];
  const endStr = match[2];

  let start;
  let end;
  if (!startStr && !endStr) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` }
    });
  } else if (!startStr && endStr) {
    // Suffix byte range: last N bytes (RFC 9110 §14.1.2)
    const suffix = Number(endStr);
    if (!Number.isFinite(suffix) || suffix <= 0) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${total}` }
      });
    }
    start = Math.max(0, total - suffix);
    end = total - 1;
  } else {
    start = Number(startStr);
    end = endStr ? Math.min(Number(endStr), total - 1) : total - 1;
  }

  if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start > end || start >= total) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` }
    });
  }

  const slice = buf.slice(start, end + 1);
  const headers = new Headers(cached.headers);
  headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
  headers.set('Content-Length', String(slice.byteLength));
  headers.set('Accept-Ranges', 'bytes');

  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Network-first for HTML navigations so online players always pick up new builds, with instant offline fallback
      if (req.mode === 'navigate') {
        try {
          const resp = await fetch(req);
          if (resp && resp.status === 200 && resp.type === 'basic') {
            cache.put(req.url, resp.clone()).catch(() => {});
          }
          return resp;
        } catch {
          const cachedNav = (await cache.match(req.url)) || (await cache.match('./index.html')) || (await cache.match('./'));
          if (cachedNav) return cachedNav;
          return Response.error();
        }
      }

      const cached = await cache.match(req.url);
      if (cached) {
        return respondWithRange(req, cached);
      }

      try {
        const resp = await fetch(req);
        if (resp && resp.status === 200 && resp.type === 'basic') {
          cache.put(req.url, resp.clone()).catch(() => {});
        }
        return resp;
      } catch {
        return Response.error();
      }
    })
  );
});
