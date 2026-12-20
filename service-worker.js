const CACHE = 'airfryer-v1';

const ASSETS = [
    './',
    './style.css',
    './script.js',
    './site.webmanifest',
    './lang/de.json',
    './lang/en.json',
    './lang/es.json',
    './lang/ja.json',
    './lang/ru.json',
    './lang/zh.json',
    './assets/icons/favicon.svg',
    './assets/icons/favicon.ico',
    './assets/icons/apple-touch-icon.png',
    './assets/icons/web-app-icon-192.png',
    './assets/icons/web-app-icon-512.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                if (response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(event.request, copy));
                }
                return response;
            })
            .catch(() =>
                caches.match(event.request).then((cached) =>
                    cached || (event.request.mode === 'navigate' ? caches.match('./') : undefined)
                )
            )
    );
});
