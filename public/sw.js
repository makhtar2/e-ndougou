// E-Ndougou · service worker : navigation réseau d'abord, ressources statiques en cache
const CACHE_NAME = 'e-ndougou-pwa-v1';

const PRECACHE_ASSETS = [
  '/',
  '/marche',
  '/carte',
  '/espace',
  '/chaine',
  '/tracabilite',
  '/service-client',
  '/messages',
  '/vendre',
  '/offline.html',
  '/logo.png',
  '/hero-farmer.jpg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/produits/recolte.svg',
  '/produits/semences.svg',
  '/produits/plants.svg',
  '/produits/intrants.svg',
];

// Installation : Mise en cache des ressources essentielles du Walo
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[Walo SW] Pré-cache partiel (ressources manquantes ignorées) :', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activation : Nettoyage des anciens caches et prise de contrôle immédiate
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Interception des requêtes avec tolérance totale aux coupures réseau
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Ignorer requêtes non-GET et extensions
  if (request.method !== 'GET' || !request.url.startsWith('http')) {
    return;
  }

  // 1. Pages HTML / Navigation : Network First avec secours Cache instantané
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          // Hors-ligne au champ : récupérer la page depuis le cache
          const cached = await caches.match(request);
          if (cached) return cached;
          
          // Fallback sur le catalogue Marché ou l'écran offline
          const fallbackMarche = await caches.match('/marche');
          if (fallbackMarche) return fallbackMarche;

          return caches.match('/offline.html');
        })
    );
    return;
  }

  // 2. Images, styles et scripts : Stale While Revalidate / Cache First
  const isStaticAsset =
    request.destination === 'image' ||
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'font' ||
    request.url.includes('/_next/static/');

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const copy = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return networkResponse;
          })
          .catch(() => {
            // Réseau coupé : renvoyer placeholder si image
            if (request.destination === 'image') {
              return caches.match('/hero-farmer.jpg');
            }
          });

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // 3. Autres requêtes : Réseau en priorité avec fallback cache
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

// Notifications push : commandes, missions, paiements
self.addEventListener('push', (event) => {
  let d = { titre: 'E-Ndougou', texte: '', url: '/espace' };
  try {
    d = { ...d, ...event.data.json() };
  } catch {
    /* message sans données */
  }
  event.waitUntil(
    self.registration.showNotification(d.titre, {
      body: d.texte,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: d.titre + d.url,
      data: { url: d.url },
      vibrate: [80, 40, 80],
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fenetres) => {
      for (const f of fenetres) {
        if ('focus' in f) {
          if ('navigate' in f) f.navigate(url);
          return f.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
