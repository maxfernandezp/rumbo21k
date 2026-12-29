// Avisos de entrenamiento. Este archivo solo muestra las notificaciones: no guarda ni intercepta nada de la app.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch(err) {}
  e.waitUntil(self.registration.showNotification(d.titulo || "Rumbo a los 21K", {body:d.texto || "Chicken Jo te espera para correr.", icon:"icono-21k-180_1.png", tag:"entrenamiento", renotify:true}));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window", includeUncontrolled:true}).then(l => l.length ? l[0].focus() : self.clients.openWindow("./")));
});
