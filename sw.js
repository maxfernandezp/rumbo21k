// Avisos de entrenamiento. Este archivo solo muestra las notificaciones: no guarda ni intercepta nada de la app.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch(err) {}
  const hoy = new Date(), f = `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,"0")}-${String(hoy.getDate()).padStart(2,"0")}`;
  const pausa = caches.open("rumbo21k-estado").then(c => c.match("pausa")).then(r => r ? r.text() : "").catch(() => "");
  // En pausa por enfermedad o lesión no se insiste (el iPhone obliga a mostrar algo, así que va sin sonido)
  e.waitUntil(pausa.then(p => p >= f ? self.registration.showNotification("Hoy descansas, Jo", {body:"Estás en pausa. Mejórate.", icon:"icono-21k-180_1.png", tag:"entrenamiento", silent:true}) : self.registration.showNotification(d.titulo || "Rumbo a los 21K", {body:d.texto || "Chicken Jo te espera para correr.", icon:"icono-21k-180_1.png", tag:"entrenamiento", renotify:true})));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window", includeUncontrolled:true}).then(l => l.length ? l[0].focus() : self.clients.openWindow("./")));
});
