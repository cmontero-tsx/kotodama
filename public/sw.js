// Minimal service worker: it makes the app installable as a PWA. It deliberately caches nothing,
// so every request still goes through Cloudflare Access and the app is always the latest deploy.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
