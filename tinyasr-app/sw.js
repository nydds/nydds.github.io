// TinyASR 한영 — service worker
// 1) GitHub Pages can't send COOP/COEP headers: this worker adds them to every same-origin response so
//    SharedArrayBuffer + multithreaded WASM work. Where that's unavailable the page falls back to the
//    single-threaded build.
// 2) Precaches the app shell (HTML, icons, WASM engine, VAD + punctuation models) for offline boot.
//    The per-language speech models (models/*.tfz.gz, ~33–38 MB each) are stored by the page in the
//    Cache API ('tinyasr-models-v1') the first time they are downloaded.
// 3) v3: index.html now registers and calls reg.update() on every load (also when crossOriginIsolated),
//    so returning users / the installed Android WebAPK leave the old v1/v2 shells; this activate step
//    deletes every other 'tinyasr-shell-*' cache.
// 4) v4: mic capture fix (silent GainNode sink + ScriptProcessor fallback + live level meter). Bump purges
//    the v1/v2/v3 shells the same way.

const VERSION = 'v4';
const SHELL = 'tinyasr-shell-' + VERSION;
const SHELL_FILES = [
  './', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './engine/tinyasr.wasm', './engine/tinyasr-relaxed.wasm', './engine/tinyasr-mt.wasm', './engine/tinyasr-mt-relaxed.wasm',
  './models/silero_vad.onnx.gz', './models/tinypar.tpar.gz',
];

self.addEventListener('install', ev => {
  // cache:'reload' so the new shell never comes from GitHub Pages' 10-minute HTTP cache.
  ev.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('tinyasr-shell-') && k !== SHELL).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function withCoi(res) {
  if (!res || res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Resource-Policy', 'cross-origin');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

async function handle(req) {
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return fetch(req);
  const shell = await caches.open(SHELL);
  if (req.mode === 'navigate') {
    // Network first so updates show up; fall back to the cached app shell offline.
    try {
      const res = await Promise.race([
        fetch(req, { cache: 'no-cache' }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000)),
      ]);
      if (res && res.ok) shell.put('./index.html', res.clone()).catch(() => {});
      return withCoi(res);
    } catch (e) {
      const cached = await shell.match('./index.html');
      if (cached) return withCoi(cached);
      return new Response('오프라인 상태예요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  }
  const cached = await shell.match(req, { ignoreSearch: true });
  if (cached) return withCoi(cached);
  try { return withCoi(await fetch(req)); }
  catch (e) { return new Response('', { status: 504 }); }
}

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;
  ev.respondWith(handle(req));
});
