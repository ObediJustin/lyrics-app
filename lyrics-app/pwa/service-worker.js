const CACHE_NAME = 'lyrics-app-v1.0';
const urlsToCache = [
  '/lyrics-app/public/index.html',
  '/lyrics-app/public/chants.html',
  '/lyrics-app/public/chant.html',
  '/lyrics-app/public/search.html',
  '/lyrics-app/public/favorites.html',
  '/lyrics-app/assets/css/style.css',
  '/lyrics-app/assets/js/app.js',
  '/lyrics-app/assets/icons/music-note.svg',
  '/lyrics-app/pwa/manifest.json',
  '/lyrics-app/api/getCategories.php',
  '/lyrics-app/api/getChants.php',
  '/lyrics-app/api/getChant.php'
];

// Installation du Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache ouvert');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Activation du Service Worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Suppression de l\'ancien cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Stratégie: Cache First, Network Fallback
self.addEventListener('fetch', event => {
  // Ne pas intercepter les requêtes vers l'API admin
  if (event.request.url.includes('/api/auth.php') || 
      event.request.url.includes('/api/addChant.php') ||
      event.request.url.includes('/api/updateChant.php') ||
      event.request.url.includes('/api/deleteChant.php')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Retourner la réponse en cache si elle existe
        if (response) {
          return response;
        }
        
        // Sinon, faire la requête réseau
        return fetch(event.request)
          .then(response => {
            // Vérifier si la réponse est valide
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Mettre en cache la réponse pour la prochaine fois
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch(error => {
            // Fallback pour les pages HTML
            if (event.request.headers.get('accept').includes('text/html')) {
              return caches.match('/lyrics-app/public/index.html');
            }
            
            // Fallback pour les API
            if (event.request.url.includes('/api/')) {
              return new Response(JSON.stringify({
                success: false,
                message: 'Mode hors ligne - Données non disponibles'
              }), {
                headers: { 'Content-Type': 'application/json' }
              });
            }
            
            console.error('Fetch échoué:', error);
          });
      })
  );
});

// Gestion des messages
self.addEventListener('message', event => {
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});

// Gestion des push notifications (pour futures fonctionnalités)
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'Nouvelle notification Lyrics App',
    icon: '/lyrics-app/assets/icons/music-note.svg',
    badge: '/lyrics-app/assets/icons/badge.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      {
        action: 'explore',
        title: 'Voir',
        icon: '/lyrics-app/assets/icons/eye.svg'
      },
      {
        action: 'close',
        title: 'Fermer',
        icon: '/lyrics-app/assets/icons/close.svg'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('Lyrics App', options)
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/lyrics-app/public/index.html')
    );
  }
});