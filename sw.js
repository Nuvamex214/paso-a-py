// Paso a Py sin conexión. Guarda la app completa en el dispositivo la primera vez que se abre
// con internet; después responde desde esa copia y, si hay red, la actualiza por detrás.
// Al publicar cambios hay que subir VERSION para que los teléfonos descarguen la copia nueva.
const VERSION = "paso-a-py-v5";
const CACHE_FUENTES = "paso-a-py-fuentes";
const ARCHIVOS = [
  "./",
  "index.html",
  "app.js",
  "contenido-u1.js",
  "contenido-u2.js",
  "contenido-u3.js",
  "contenido-u4.js",
  "linux-u1.js",
  "linux-u2.js",
  "linux-u3.js",
  "linux-u4.js",
  "linux-u5.js",
  "linux-u6.js",
  "linux-u7.js",
  "linux-u8.js",
  "terminal.js",
  "sonido.js",
  "manifest.webmanifest",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
  "iconos/icono-maskable-512.png",
  "iconos/apple-touch-icon.png",
];
// Debe ser la misma dirección que usa el <link> de fuentes en index.html.
const HOJA_FUENTES = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400..700&family=JetBrains+Mono:wght@400..600&display=swap";

// Las tipografías son un extra: si no se pueden guardar, la app usa las del sistema.
// Se guardan cuando la página lo pide (mensaje "guardar-fuentes"), nunca durante la instalación,
// para que un servidor de fuentes lento no retrase la copia sin conexión.
async function guardarFuentes() {
  try {
    const cache = await caches.open(CACHE_FUENTES);
    if (await cache.match(HOJA_FUENTES)) return;
    const hoja = await fetch(HOJA_FUENTES);
    if (!hoja.ok) return;
    const css = await hoja.clone().text();
    await cache.put(HOJA_FUENTES, hoja);
    // Solo los alfabetos que usa el español.
    const urls = [];
    const bloque = /\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*\{[^}]*?url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g;
    let m;
    while ((m = bloque.exec(css))) if (m[1] === "latin" || m[1] === "latin-ext") urls.push(m[2]);
    await Promise.all([...new Set(urls)].map(u => fetch(u).then(r => (r.ok ? cache.put(u, r) : null)).catch(() => null)));
  } catch (e) { /* sin fuentes guardadas */ }
}

self.addEventListener("install", evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(ARCHIVOS.map(a => new Request(a, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", evento => {
  evento.waitUntil((async () => {
    const llaves = await caches.keys();
    const viejas = llaves.filter(k => k.startsWith("paso-a-py-v") && k !== VERSION);
    await Promise.all(viejas.map(k => caches.delete(k)));
    await self.clients.claim();
    // Las versiones 1 a 3 no se recargan solas al llegar una nueva: la ventana abierta seguiría con el juego
    // anterior hasta cerrar la app dos veces. Se recarga desde aquí; la lección a medias se retoma sola.
    // (De la versión 4 en adelante la propia página lo hace, cuando no interrumpe nada.)
    // No se espera a que terminen de recargarse: esas cargas las atiende este mismo service worker, y no puede
    // atenderlas hasta que termine de activarse. Esperarlas aquí dejaría la página cargando sin fin.
    if (viejas.some(k => /^paso-a-py-v[123]$/.test(k))) {
      const ventanas = await self.clients.matchAll({ type: "window" });
      ventanas.forEach(v => { try { v.navigate(v.url).catch(() => null); } catch (e) { /* sin recarga: queda como antes */ } });
    }
  })());
});

self.addEventListener("message", evento => {
  if (evento.data === "guardar-fuentes") evento.waitUntil(guardarFuentes());
});

self.addEventListener("fetch", evento => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);

  if (url.origin === self.location.origin) {
    evento.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const guardado = await cache.match(pedido, { ignoreSearch: true });
      const deRed = fetch(pedido).then(r => {
        if (r.ok && r.type === "basic") cache.put(pedido, r.clone());
        return r;
      }).catch(() => null);
      if (guardado) { evento.waitUntil(deRed); return guardado; }
      const respuesta = await deRed;
      if (respuesta) return respuesta;
      if (pedido.mode === "navigate") return (await cache.match("index.html")) || Response.error();
      return Response.error();
    })());
    return;
  }

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    evento.respondWith((async () => {
      const cache = await caches.open(CACHE_FUENTES);
      const guardado = await cache.match(pedido.url, { ignoreVary: true });
      if (guardado) return guardado;
      try {
        // Se pide con CORS para poder guardar la respuesta (una respuesta opaca no se puede revisar).
        const r = await fetch(pedido.url, { mode: "cors", credentials: "omit" });
        if (r.ok) cache.put(pedido.url, r.clone());
        return r;
      } catch (e) { return Response.error(); }
    })());
  }
});
