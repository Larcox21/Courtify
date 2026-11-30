import type { NextConfig } from "next";

// URL de la API (back_proyecto). En local: http://localhost:4000. En Vercel: la URL del proyecto de la API.
// Se lee al compilar: si cambia en Vercel, hay que volver a desplegar la web.
const API_URL = (process.env.API_URL ?? "http://localhost:4000").replace(/\/$/, "");

// Política de seguridad del contenido (CSP), según la guía de Next.js "sin nonces":
// solo se cargan scripts, estilos, imágenes y fuentes de nuestro propio dominio, y ningún
// sitio puede mostrar estas páginas dentro de un iframe (frame-ancestors 'none').
// 'unsafe-inline' hace falta porque Next.js escribe scripts dentro del HTML; usar nonces
// obligaría a generar cada página en cada visita. La defensa principal contra XSS es React,
// que siempre escapa el texto. 'unsafe-eval' solo en `pnpm dev` (React lo usa para depurar).
const enDesarrollo = process.env.NODE_ENV === "development";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${enDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const ENCABEZADOS_DE_SEGURIDAD = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" }, // lo mismo que frame-ancestors, para navegadores viejos
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Reenvío de /api: el navegador solo habla con el dominio de la web, y Next.js pasa la petición a la API.
  // Así la cookie de sesión es del mismo sitio (no de terceros). El proxy (src/proxy.ts) agrega la IP real antes.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  async headers() {
    return [
      // Todas las páginas, menos /api: las respuestas de la API traen sus propios encabezados (helmet),
      // y Swagger necesita cargar archivos de su CDN.
      { source: "/((?!api/).*)", headers: ENCABEZADOS_DE_SEGURIDAD },
      // Service worker (guía de PWA de Next.js): el navegador siempre revisa si hay una versión nueva
      // y el archivo solo puede cargar código del mismo sitio. Va después para que su CSP gane.
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
