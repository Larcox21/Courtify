# front_proyecto: web de reservaciones

Web del sistema de reservaciones de canchas (Proyecto 2, TIP-1017): landing (`/`), reservas (`/reservar`), panel (`/admin`) y páginas legales. Toda la lógica y la base de datos viven en `back_proyecto`.

> **Estado (etapa 4):** pantallas de reserva y panel terminadas con shadcn/ui. La landing, el aviso de privacidad y los términos llegan en la etapa 5 (por ahora `/privacidad` y `/terminos` dan 404), y la PWA en la etapa 6.

## Pantallas

| Ruta | Para quién | Qué hace |
|---|---|---|
| `/reservar` | Cliente | Sede → cancha → fecha (hoy a 30 días) → horario (1 a 3 bloques) → datos → confirmación con código. El anticipo es **simulado** |
| `/reservar/cancelar` | Cliente | Cancelar con código + correo (hasta 2 h antes) |
| `/admin` | Personal | Login y lista de reservas: filtros, tabla en laptop, tarjetas en celular, cancelar con confirmación |
| `/admin/reportes` | admin, encargado | Ocupación (total, por cancha y por día) e ingresos con anticipos simulados |
| `/admin/clientes` | admin, encargado | Clientes frecuentes agrupados por correo |

El rol `consulta` solo ve las reservas de su sede (sin botón Cancelar ni reportes). La API aplica los mismos permisos.

## Carpetas

```
src/
├── app/                 rutas; solo componen features
├── features/
│   ├── reservas/        reservar, confirmar y cancelar (cliente)
│   ├── auth/            sesión del personal y login
│   └── admin/           panel: reservas, reportes y clientes
├── components/ui/       shadcn/ui (botones y campos ajustados a 44 px)
├── components/shared/   aviso escolar, encabezado, campo con error, mensaje de error
└── lib/                 cliente de la API, tipos generados, formato y fecha de México
```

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
