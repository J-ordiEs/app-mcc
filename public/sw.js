const CACHE_NAME = 'mandos-tech-v3';
const urlsToCache = [
  '/',
  '/search',
  '/glosario',
  '/favoritos',
  '/mobile',
  '/auth/signin',
  '/manifest.json',
  // Iconos PWA
  '/icons/icon-72x72.svg',
  '/icons/icon-96x96.svg',
  '/icons/icon-128x128.svg',
  '/icons/icon-144x144.svg',
  '/icons/icon-152x152.svg',
  '/icons/icon-192x192.svg',
  '/icons/icon-384x384.svg',
  '/icons/icon-512x512.svg',
];

// URLs que NO deben ser cacheadas (APIs, autenticación, etc.)
const EXCLUDED_URLS = [
  '/api/auth/',
  '/api/admin/',
  '/api/mandos/',
  '/api/glosario/',
  '/api/favoritos/',
  '/api/pdfs/',
  '/api/usuarios/',
  '/api/activity/',
  '/api/stats/',
];

// Instalación del Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('💾 Cache abierto:', CACHE_NAME);
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.log('⚠️ Error cacheando recursos:', error);
      })
  );
});

// Interceptar requests
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // NO cachear requests que no sean GET
  if (request.method !== 'GET') {
    return;
  }

  // NO cachear APIs o URLs excluidas
  const isExcluded = EXCLUDED_URLS.some(excluded => 
    url.pathname.startsWith(excluded)
  );
  
  if (isExcluded) {
    console.log('🚫 URL excluida del cache:', url.pathname);
    return;
  }

  // NO cachear requests con query parameters (búsquedas dinámicas)
  if (url.search && url.search.length > 0) {
    console.log('🚫 Request con query params excluido:', url.pathname);
    return;
  }

  // Solo cachear recursos estáticos y páginas principales
  const isStaticResource = 
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/manifest.json') ||
    url.pathname === '/' ||
    url.pathname === '/search' ||
    url.pathname === '/glosario' ||
    url.pathname === '/favoritos' ||
    url.pathname === '/auth/signin';

  if (!isStaticResource) {
    console.log('🚫 Recurso no estático excluido:', url.pathname);
    return;
  }

  event.respondWith(
    caches.match(request)
      .then((response) => {
        // Devolver recurso cacheado si existe
        if (response) {
          console.log('📦 Sirviendo desde cache:', url.pathname);
          return response;
        }

        // Clonar el request
        const fetchRequest = request.clone();

        return fetch(fetchRequest).then((response) => {
          // Verificar si es una respuesta válida
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clonar la respuesta
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(request, responseToCache);
              console.log('💾 Cacheado:', url.pathname);
            })
            .catch((error) => {
              console.log('⚠️ Error cacheando:', url.pathname, error);
            });

          return response;
        }).catch((error) => {
          console.log('❌ Error en fetch:', url.pathname, error);
          // Servir página offline si está disponible
          if (request.destination === 'document') {
            return caches.match('/offline.html');
          }
        });
      })
  );
});

// Actualización del Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Eliminando cache antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Push notifications (futuro)
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'Nueva notificación de Mandos Tech',
    icon: '/icons/icon-192x192.svg',
    badge: '/icons/icon-72x72.svg',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      {
        action: 'explore',
        title: 'Ver detalles',
        icon: '/icons/icon-96x96.svg'
      },
      {
        action: 'close',
        title: 'Cerrar',
        icon: '/icons/icon-96x96.svg'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Mandos Tech', options)
  );
});