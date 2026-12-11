/* Online Games - Service Worker
 * Keep this file at the site root and keep its filename exactly: sw.js
 * Firebase Messaging remains enabled for background messages.
 */

let messaging = null;

try {
  importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
  importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");

  if (self.firebase && !firebase.apps.length) {
    firebase.initializeApp({
      apiKey: "AIzaSyBX5eOYj9WzstY6j23A7ffBezwSoZ-9a5k",
      authDomain: "online-games-27461.firebaseapp.com",
      projectId: "online-games-27461",
      storageBucket: "online-games-27461.firebasestorage.app",
      messagingSenderId: "878102769318",
      appId: "1:878102769318:web:beea53b8aeb0caa212ce67"
    });
  }

  if (self.firebase && firebase.messaging) {
    messaging = firebase.messaging();
    messaging.onBackgroundMessage((payload) => {
      const title = payload?.notification?.title || payload?.data?.title || "Online Games";
      const options = {
        body: payload?.notification?.body || payload?.data?.body || "لديك إشعار جديد",
        icon: "./icon.svg",
        badge: "./icon.svg",
        data: payload?.data || {}
      };
      return self.registration.showNotification(title, options);
    });
  }
} catch (error) {
  // Do not let a Firebase CDN/network failure prevent the service worker itself
  // from installing. Foreground page notifications can still use this worker.
  console.error("Online Games Firebase Messaging initialization failed:", error);
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = new URL("./", self.location.href).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(targetUrl);
        return;
      }
    }
    await self.clients.openWindow(targetUrl);
  })());
});
