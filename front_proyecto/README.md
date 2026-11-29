# front_proyecto: web de reservaciones

Web del sistema de reservaciones de canchas (Proyecto 2, TIP-1017): landing (`/`), reservas (`/reservar`), panel (`/admin`) y páginas legales. Toda la lógica y la base de datos viven en `back_proyecto`.

> **Estado (etapa 3):** proyecto mínimo con el reenvío de `/api` hacia la API y los tipos generados desde su OpenAPI. Las pantallas llegan en la etapa 4.

## Requisitos

- Node.js 24 y pnpm 10.
- La API (`back_proyecto`) corriendo en `http://localhost:4000` (`pnpm dev` en esa carpeta).

## Primera vez

```bash
cd front_proyecto
pnpm install
cp .env.example .env.local   # SECRETO_REENVIO debe ser igual al de back_proyecto/.env
pnpm dev                     # http://localhost:3000
```

Prueba el reenvío: http://localhost:3000/api/salud debe responder `{"ok":true}` y http://localhost:3000/api/docs muestra Swagger.

## Cómo llega una petición a la API

```
navegador ──/api/...──▶ web (Next.js) ──proxy.ts: agrega la IP del visitante + secreto──▶ rewrites ──▶ API (Express)
```

El navegador nunca habla con el dominio de la API: así la cookie de sesión es del mismo sitio que la web.

## Tipos de la API

`src/lib/api/esquema.d.ts` se genera con `openapi-typescript` desde `/api/openapi.json` (que a su vez sale de los esquemas Zod del back). Se sube a Git para que Vercel compile sin necesitar la API. Para regenerarlo: con la API corriendo, `pnpm api:tipos`.
