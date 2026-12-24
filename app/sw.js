/* Uygulamayı telefona kaydeder; internet yokken de açılır.
   Dosyalardan biri değişince SURUM'u artır. */
const SURUM = 'ezan-7-5';
const DOSYALAR = [
  "./",
  "web.css",
  "web.js",
  "remake.css",
  "remake.js",
  "guncelle.js",
  "zikir.js",
  "vendor/adhan.min.js",
  "manifest.json",
  "tevhid_meali.js",
  "adhan.mp3",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "vendor/fontawesome/css/all.min.css",
  "vendor/fontawesome/webfonts/fa-brands-400.woff2",
  "vendor/fontawesome/webfonts/fa-regular-400.woff2",
  "vendor/fontawesome/webfonts/fa-solid-900.woff2",
  "vendor/fontawesome/webfonts/fa-v4compatibility.woff2",
  "vendor/fonts/amiri-arabic-21.woff2",
  "vendor/fonts/amiri-arabic-24.woff2",
  "vendor/fonts/amiri-latin-23.woff2",
  "vendor/fonts/amiri-latin-26.woff2",
  "vendor/fonts/amiri-latin-ext-22.woff2",
  "vendor/fonts/amiri-latin-ext-25.woff2",
  "vendor/yazi/alegreya-500_700-latin-ext.woff2",
  "vendor/yazi/alegreya-500_700-latin.woff2",
  "vendor/yazi/alegreya-sans-400-latin-ext.woff2",
  "vendor/yazi/alegreya-sans-400-latin.woff2",
  "vendor/yazi/alegreya-sans-500-latin-ext.woff2",
  "vendor/yazi/alegreya-sans-500-latin.woff2",
  "vendor/yazi/alegreya-sans-700-latin-ext.woff2",
  "vendor/yazi/alegreya-sans-700-latin.woff2",
  "vendor/yazi/yazi.css"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ezan-') && k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/* iPhone sesi parça parça ister (Range); kayıtlı dosyadan o parçayı kes */
async function parca(res, range) {
  const m = /bytes=(\d*)-(\d*)/.exec(range), tur = res.headers.get('content-type') || 'audio/mp4', blob = await res.blob(), n = blob.size;
  const a = m[1] === '' ? n - Number(m[2]) : Number(m[1]);
  const b = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), n - 1) : n - 1;
  return new Response(blob.slice(a, b + 1), { status: 206, headers: { 'Content-Type': tur, 'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(SURUM);
    const page = e.request.mode === 'navigate';
    const hit = (await c.match(page ? './' : e.request, { ignoreSearch: true })) || (await (await caches.open('ses-1')).match(e.request.url)); /* ses-1: kullanıcının indirdiği zikir kaydı */
    const range = e.request.headers.get('range');
    if (hit) return range ? parca(hit, range) : hit;
    return fetch(e.request);
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => (w[0] ? w[0].focus() : self.clients.openWindow('./'))));
});
