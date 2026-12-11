importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBX5eOYj9WzstY6j23A7ffBezwSoZ-9a5k",
  authDomain: "online-games-27461.firebaseapp.com",
  projectId: "online-games-27461",
  storageBucket: "online-games-27461.firebasestorage.app",
  messagingSenderId: "878102769318",
  appId: "1:878102769318:web:beea53b8aeb0caa212ce67"
});

const messaging = firebase.messaging();

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

messaging.onBackgroundMessage(async payload => {
  const data = payload.data || {};
  const title = payload.notification?.title || data.title || "Online Games";
  const options = {
    body: payload.notification?.body || data.body || "لديك إشعار جديد",
    icon: "./icon.svg",
    badge: "./icon.svg",
    data,
    tag: data.messageId || data.tag || undefined,
    renotify: false
  };

  // The server may include the current unread total in data.badgeCount.
  // Badge APIs are supported only by some installed web-app environments.
  const badgeCount = Number(data.badgeCount);
  if (Number.isFinite(badgeCount) && badgeCount > 0 && "setAppBadge" in self) {
    try { await self.setAppBadge(badgeCount); } catch (error) { console.warn("App badge update failed", error); }
  }

  await self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", event => {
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
