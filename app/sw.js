/* Uygulamayı telefona kaydeder; internet yokken de açılır.
   Dosyalardan biri değişince SURUM'u artır. */
const SURUM = 'ezan-6.3-1';
const DOSYALAR = [
  "./",
  "web.css",
  "web.js",
  "vendor/adhan.min.js",
  "manifest.json",
  "tevhid_meali.js",
  "adhan.mp3",
  "icon-180.png",
  "icon-192.png",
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
  "vendor/fonts/cinzel-latin-46.woff2",
  "vendor/fonts/cinzel-latin-48.woff2",
  "vendor/fonts/cinzel-latin-50.woff2",
  "vendor/fonts/cinzel-latin-ext-45.woff2",
  "vendor/fonts/cinzel-latin-ext-47.woff2",
  "vendor/fonts/cinzel-latin-ext-49.woff2",
  "vendor/fonts/cormorant-garamond-latin-10.woff2",
  "vendor/fonts/cormorant-garamond-latin-2.woff2",
  "vendor/fonts/cormorant-garamond-latin-4.woff2",
  "vendor/fonts/cormorant-garamond-latin-6.woff2",
  "vendor/fonts/cormorant-garamond-latin-8.woff2",
  "vendor/fonts/cormorant-garamond-latin-ext-1.woff2",
  "vendor/fonts/cormorant-garamond-latin-ext-3.woff2",
  "vendor/fonts/cormorant-garamond-latin-ext-5.woff2",
  "vendor/fonts/cormorant-garamond-latin-ext-7.woff2",
  "vendor/fonts/cormorant-garamond-latin-ext-9.woff2",
  "vendor/fonts/dm-sans-latin-12.woff2",
  "vendor/fonts/dm-sans-latin-14.woff2",
  "vendor/fonts/dm-sans-latin-16.woff2",
  "vendor/fonts/dm-sans-latin-18.woff2",
  "vendor/fonts/dm-sans-latin-20.woff2",
  "vendor/fonts/dm-sans-latin-ext-11.woff2",
  "vendor/fonts/dm-sans-latin-ext-13.woff2",
  "vendor/fonts/dm-sans-latin-ext-15.woff2",
  "vendor/fonts/dm-sans-latin-ext-17.woff2",
  "vendor/fonts/dm-sans-latin-ext-19.woff2",
  "vendor/fonts/fonts.css",
  "vendor/fonts/gfs-didot-latin-75.woff2",
  "vendor/fonts/inter-latin-36.woff2",
  "vendor/fonts/inter-latin-38.woff2",
  "vendor/fonts/inter-latin-40.woff2",
  "vendor/fonts/inter-latin-42.woff2",
  "vendor/fonts/inter-latin-44.woff2",
  "vendor/fonts/inter-latin-ext-35.woff2",
  "vendor/fonts/inter-latin-ext-37.woff2",
  "vendor/fonts/inter-latin-ext-39.woff2",
  "vendor/fonts/inter-latin-ext-41.woff2",
  "vendor/fonts/inter-latin-ext-43.woff2",
  "vendor/fonts/libre-baskerville-latin-60.woff2",
  "vendor/fonts/libre-baskerville-latin-62.woff2",
  "vendor/fonts/libre-baskerville-latin-64.woff2",
  "vendor/fonts/libre-baskerville-latin-ext-59.woff2",
  "vendor/fonts/libre-baskerville-latin-ext-61.woff2",
  "vendor/fonts/libre-baskerville-latin-ext-63.woff2",
  "vendor/fonts/nunito-latin-52.woff2",
  "vendor/fonts/nunito-latin-54.woff2",
  "vendor/fonts/nunito-latin-56.woff2",
  "vendor/fonts/nunito-latin-58.woff2",
  "vendor/fonts/nunito-latin-ext-51.woff2",
  "vendor/fonts/nunito-latin-ext-53.woff2",
  "vendor/fonts/nunito-latin-ext-55.woff2",
  "vendor/fonts/nunito-latin-ext-57.woff2",
  "vendor/fonts/playfair-display-latin-28.woff2",
  "vendor/fonts/playfair-display-latin-30.woff2",
  "vendor/fonts/playfair-display-latin-32.woff2",
  "vendor/fonts/playfair-display-latin-34.woff2",
  "vendor/fonts/playfair-display-latin-ext-27.woff2",
  "vendor/fonts/playfair-display-latin-ext-29.woff2",
  "vendor/fonts/playfair-display-latin-ext-31.woff2",
  "vendor/fonts/playfair-display-latin-ext-33.woff2",
  "vendor/fonts/poppins-latin-66.woff2",
  "vendor/fonts/poppins-latin-68.woff2",
  "vendor/fonts/poppins-latin-70.woff2",
  "vendor/fonts/poppins-latin-72.woff2",
  "vendor/fonts/poppins-latin-74.woff2",
  "vendor/fonts/poppins-latin-ext-65.woff2",
  "vendor/fonts/poppins-latin-ext-67.woff2",
  "vendor/fonts/poppins-latin-ext-69.woff2",
  "vendor/fonts/poppins-latin-ext-71.woff2",
  "vendor/fonts/poppins-latin-ext-73.woff2",
  "vendor/fonts/raleway-latin-77.woff2",
  "vendor/fonts/raleway-latin-79.woff2",
  "vendor/fonts/raleway-latin-81.woff2",
  "vendor/fonts/raleway-latin-83.woff2",
  "vendor/fonts/raleway-latin-85.woff2",
  "vendor/fonts/raleway-latin-ext-76.woff2",
  "vendor/fonts/raleway-latin-ext-78.woff2",
  "vendor/fonts/raleway-latin-ext-80.woff2",
  "vendor/fonts/raleway-latin-ext-82.woff2",
  "vendor/fonts/raleway-latin-ext-84.woff2"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ezan-') && k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/* iPhone sesi parça parça ister (Range); kayıtlı dosyadan o parçayı kes */
async function parca(res, range) {
  const m = /bytes=(\d*)-(\d*)/.exec(range), buf = await res.arrayBuffer(), n = buf.byteLength;
  const a = m[1] === '' ? n - Number(m[2]) : Number(m[1]);
  const b = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), n - 1) : n - 1;
  return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(SURUM);
    const page = e.request.mode === 'navigate';
    const hit = await c.match(page ? './' : e.request, { ignoreSearch: true });
    const range = e.request.headers.get('range');
    if (hit) return range ? parca(hit, range) : hit;
    return fetch(e.request);
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => (w[0] ? w[0].focus() : self.clients.openWindow('./'))));
});
