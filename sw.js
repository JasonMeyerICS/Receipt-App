/* Work Receipts service worker: lets the installed app open and work offline.
   The app page is fetched fresh when online (so updates show up), with the
   cached copy used offline. Icons, the PDF library and fonts are cached after
   first use. Bump VERSION when files here change. */
const VERSION = 'v8';
const CACHE = 'receipts-' + VERSION;
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-48.png'];
const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    try { await c.add(new Request(LIB, {mode: 'cors'})); } catch (_) { /* cached on first use instead */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // The app page: network first, cached copy when offline.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        const c = await caches.open(CACHE); c.put('./index.html', res.clone());
        return res;
      } catch (_) {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Own files, the PDF library and Google Fonts: cache first.
  const cacheable = url.origin === location.origin ||
    url.hostname === 'cdnjs.cloudflare.com' ||
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!cacheable) return;
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    } catch (_) { return Response.error(); }
  })());
});

/* ---------- Sunday-evening reminder ----------
   Android runs 'periodicsync' for the installed app about once or twice a day.
   From Sunday 5 PM, if the week that's ending has receipts that haven't been
   sent, show one notification for that week. If no check happened on Sunday
   evening, the reminder for that week comes at the next check instead.
   Data is read from the app's own storage. (The setting is still stored as
   'notifyMonday' so phones that already turned it on keep it.) */
const DB_NAME = 'work-receipts';
const pad2 = n => String(n).padStart(2, '0');
const ymdOf = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
function isoWeekNo(d) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 3 - ((d.getDay() + 6) % 7)), w1 = new Date(t.getFullYear(), 0, 4);
  return 1 + Math.round(((t - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7);
}
function openDocs() {
  return new Promise((ok, bad) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('photos'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error);
  });
}
function readAll(idb) {
  return new Promise((ok, bad) => {
    const out = new Map(), c = idb.transaction('docs').objectStore('docs').openCursor();
    c.onsuccess = () => { const cur = c.result; if (cur) { out.set(cur.key, cur.value); cur.continue(); } else ok(out); };
    c.onerror = () => bad(c.error);
  });
}
function putDoc(idb, key, val) {
  return new Promise((ok, bad) => { const t = idb.transaction('docs', 'readwrite'); t.objectStore('docs').put(val, key); t.oncomplete = ok; t.onerror = () => bad(t.error); });
}
async function waitingReport(now = new Date()) {
  const idb = await openDocs();
  try {
    const docs = await readAll(idb), s = docs.get('settings/main') || {};
    if (!s.notifyMonday) return null;
    const thisMon = mondayOf(now), sunEve = new Date(thisMon);
    sunEve.setDate(sunEve.getDate() + 6); sunEve.setHours(17, 0, 0, 0);
    const ending = now >= sunEve;                                  /* Sunday 5 PM or later */
    const wk = new Date(thisMon); if (!ending) wk.setDate(wk.getDate() - 7);   /* else catch up on last week */
    const a = ymdOf(wk), endD = new Date(wk); endD.setDate(endD.getDate() + 6); const b = ymdOf(endD);
    if (s.lastReportWeek === a || docs.has('reports/w' + a)) return null;   /* already sent */
    if ((docs.get('meta/notify') || {}).week === a) return null;          /* already reminded */
    let n = 0, total = 0;
    for (const [k, v] of docs) if (k.startsWith('receipts/') && v && v.date >= a && v.date <= b) { n++; total += Number(v.amount) || 0; }
    if (!n) return null;
    return {idb, week: a, label: 'Week ' + isoWeekNo(wk), ending, n, total, auto: !!(s.gasAuto && s.gasUrl && s.gasKey && s.managerEmail)};
  } catch (e) { idb.close(); throw e; }
}
async function remindIfWaiting() {
  const w = await waitingReport();
  if (!w) return;
  try {
    const money = '$' + w.total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    await self.registration.showNotification('Receipts waiting to send', {
      body: `${w.label}: ${w.n} receipt${w.n === 1 ? '' : 's'}, ${money} not sent yet. ` + (w.ending
        ? (w.auto ? "It'll be emailed automatically when you open the app tomorrow, or tap to send it now." : 'Tap to send it before the new week starts.')
        : (w.auto ? 'Open the app to email it automatically.' : 'Tap to send your report.')),
      icon: 'icons/icon-192.png', badge: 'icons/favicon-48.png', tag: 'receipts-weekly', data: {url: './'}
    });
    await putDoc(w.idb, 'meta/notify', {week: w.week, at: Date.now()});
  } finally { w.idb.close(); }
}
self.addEventListener('periodicsync', e => { if (e.tag === 'receipts-monday') e.waitUntil(remindIfWaiting()); });
self.addEventListener('message', e => {
  if (e.data === 'check-reminder') e.waitUntil(remindIfWaiting());
  if (e.data === 'test-reminder') e.waitUntil(self.registration.showNotification('Receipts reminder is on', {
    body: "You'll get a notice like this on Sunday evenings when the week's receipts haven't been sent.",
    icon: 'icons/icon-192.png', badge: 'icons/favicon-48.png', tag: 'receipts-test', data: {url: './'}
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
    for (const c of await self.clients.matchAll({type: 'window', includeUncontrolled: true})) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
    }
    return self.clients.openWindow(url);
  })());
});
