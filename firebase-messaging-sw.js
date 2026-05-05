// firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyBspjmgXHREXHciKYyunLwPdBnuQhepj1U",
    authDomain: "altibex-19bc2.firebaseapp.com",
    databaseURL: "https://altibex-19bc2-default-rtdb.firebaseio.com/",
    projectId: "altibex-19bc2",
    messagingSenderId: "677671233398",
    appId: "1:677671233398:web:8b38860b819864d2123c57"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
    console.log('[sw] Background notification received:', payload);
    
    // Extract notification data
    let title = 'MT5 Bot Update';
    let body = 'A trading level has been updated';
    let icon = '/favicon.ico';
    
    if (payload.notification) {
        title = payload.notification.title || title;
        body = payload.notification.body || body;
    }
    
    // Also check data payload (Firebase Console sometimes sends in 'data')
    if (payload.data) {
        title = payload.data.title || title;
        body = payload.data.body || body;
    }
    
    // Notification options
    const options = {
        body: body,
        icon: icon,
        badge: icon,
        vibrate: [200, 100, 200],
        requireInteraction: true,
        silent: false,
        renotify: true,
        tag: 'mt5-update', // Prevents duplicate notifications
        data: {
            clickAction: '/',
            timestamp: Date.now()
        }
    };
    
    // Show the notification
    console.log('[sw] Attempting to show notification:', title, body);
    
    self.registration.showNotification(title, options)
        .then(() => {
            console.log('[sw] Notification shown successfully');
        })
        .catch(error => {
            console.error('[sw] Error showing notification:', error);
        });
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
    console.log('[sw] Notification clicked:', event.notification);
    event.notification.close();
    
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(windowClients => {
                // Check if there's already a window/tab open
                for (let client of windowClients) {
                    if (client.url === '/' && 'focus' in client) {
                        return client.focus();
                    }
                }
                // If no window/tab is open, open a new one
                if (clients.openWindow) {
                    return clients.openWindow('/');
                }
            })
    );
});

// Service worker lifecycle
self.addEventListener('install', (event) => {
    console.log('[sw] Installing service worker...');
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    console.log('[sw] Activating service worker...');
    event.waitUntil(clients.claim());
});