import type { NextConfig } from "next";

// URL de la API (back_proyecto). En local: http://localhost:4000. En Vercel: la URL del proyecto de la API.
// Se lee al compilar: si cambia en Vercel, hay que volver a desplegar la web.
const API_URL = (process.env.API_URL ?? "http://localhost:4000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Reenvío de /api: el navegador solo habla con el dominio de la web, y Next.js pasa la petición a la API.
  // Así la cookie de sesión es del mismo sitio (no de terceros). El proxy (src/proxy.ts) agrega la IP real antes.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  // Service worker (guía de PWA de Next.js): el navegador siempre revisa si hay una versión nueva
  // y el archivo solo puede cargar código del mismo sitio.
  async headers() {
    return [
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
