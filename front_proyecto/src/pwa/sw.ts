/**
 * Service worker de Courtify. Se escribe en TypeScript y `pnpm sw` lo compila a public/sw.js
 * (con tsconfig.sw.json). Lo registra src/pwa/registrar-sw.tsx, solo en producción.
 *
 * Reglas (CLAUDE.md):
 * - NUNCA guarda /api ni /admin: ahí hay datos personales y sesiones. Esas peticiones van directo a la red.
 * - No guarda páginas: sin conexión, cualquier página muestra /sin-conexion, que avisa que no se puede reservar.
 * - Solo guarda la página sin conexión, los iconos y los archivos de /_next/static
 *   (JS, CSS y fuentes con un hash en el nombre: nunca cambian y no tienen datos de nadie).
 */

// Con la librería "WebWorker", `self` es el service worker; esta línea solo le da el tipo exacto.
const sw = self as unknown as ServiceWorkerGlobalScope;

/** Si cambia lo que se guarda en BASE, se sube la versión y el caché viejo se borra al activarse. */
const VERSION = "v1";
const CACHE_BASE = `courtify-base-${VERSION}`;
const CACHE_ESTATICOS = "courtify-estaticos";
const MAX_ESTATICOS = 120;

const PAGINA_SIN_CONEXION = "/sin-conexion";
const ICONOS = ["/iconos/icono-192.png", "/iconos/icono-512.png", "/iconos/icono-maskable-512.png"];

/** Busca en el HTML los archivos de /_next/static que la página necesita (CSS, JS y fuentes). */
function recursosDeLaPagina(html: string): string[] {
  const encontrados = html.match(/\/_next\/static\/[^"'\s()\\<>&]+/g) ?? [];
  return [...new Set(encontrados)];
}

// Instalar: guardar la página sin conexión con sus estilos y scripts, y los iconos.
sw.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_BASE);
      const respuesta = await fetch(PAGINA_SIN_CONEXION, { cache: "reload" });
      if (!respuesta.ok) throw new Error(`No se pudo guardar ${PAGINA_SIN_CONEXION}: ${respuesta.status}`);
      const html = await respuesta.clone().text();
      await cache.put(PAGINA_SIN_CONEXION, respuesta);
      await cache.addAll([...recursosDeLaPagina(html), ...ICONOS]);
      // No guardamos páginas, así que la versión nueva puede tomar el control de inmediato.
      await sw.skipWaiting();
    })(),
  );
});

// Activar: borrar cachés de versiones anteriores y controlar las pestañas abiertas.
sw.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      const vigentes = [CACHE_BASE, CACHE_ESTATICOS];
      for (const nombre of await caches.keys()) {
        if (!vigentes.includes(nombre)) await caches.delete(nombre);
      }
      // Precarga de navegación: el navegador pide la página mientras el service worker arranca.
      await sw.registration.navigationPreload?.enable();
      await sw.clients.claim();
    })(),
  );
});

sw.addEventListener("fetch", (evento) => {
  const peticion = evento.request;
  if (peticion.method !== "GET") return;
  const url = new URL(peticion.url);
  if (url.origin !== sw.location.origin) return;

  // Abrir una página: siempre de la red (nunca se guarda). Si no hay red, la página sin conexión.
  if (peticion.mode === "navigate") {
    evento.respondWith(abrirPagina(evento));
    return;
  }

  // /api y /admin: no se tocan (ni se leen ni se guardan).
  if (url.pathname === "/api" || url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  if (url.pathname.startsWith("/_next/static/") || ICONOS.includes(url.pathname)) {
    evento.respondWith(primeroDelCache(peticion));
  }
  // Todo lo demás va a la red como si no hubiera service worker.
});

async function abrirPagina(evento: FetchEvent): Promise<Response> {
  try {
    const precargada = (await evento.preloadResponse) as Response | undefined;
    return precargada ?? (await fetch(evento.request));
  } catch {
    const guardada = await caches.match(PAGINA_SIN_CONEXION, { cacheName: CACHE_BASE });
    return guardada ?? new Response("Sin conexión", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

/** Archivos que nunca cambian: del caché si ya están; si no, de la red y se guardan. */
async function primeroDelCache(peticion: Request): Promise<Response> {
  const guardada = await caches.match(peticion);
  if (guardada) return guardada;
  const respuesta = await fetch(peticion);
  if (respuesta.ok) {
    const cache = await caches.open(CACHE_ESTATICOS);
    await cache.put(peticion, respuesta.clone());
    await recortar(cache);
  }
  return respuesta;
}

/** Cada despliegue trae archivos nuevos; se borran los más viejos para que el caché no crezca sin fin. */
async function recortar(cache: Cache) {
  const claves = await cache.keys();
  for (const clave of claves.slice(0, Math.max(0, claves.length - MAX_ESTATICOS))) {
    await cache.delete(clave);
  }
}
