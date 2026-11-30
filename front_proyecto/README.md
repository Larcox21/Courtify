# front_proyecto: web de reservaciones

Web del sistema de reservaciones de canchas (Proyecto 2, TIP-1017): landing (`/`), reservas (`/reservar`), panel (`/admin`) y páginas legales. Toda la lógica y la base de datos viven en `back_proyecto`.

> **Estado (etapa 6):** landing, reservas, panel, páginas legales y PWA instalable terminados.

## Pantallas

| Ruta | Para quién | Qué hace |
|---|---|---|
| `/reservar` | Cliente | Sede → cancha → fecha (hoy a 30 días) → horario (1 a 3 bloques) → datos → confirmación con código. El anticipo es **simulado** |
| `/reservar/cancelar` | Cliente | Cancelar con código + correo (hasta 2 h antes) |
| `/admin` | Personal | Login y lista de reservas: filtros, tabla en laptop, tarjetas en celular, cancelar con confirmación |
| `/admin/reportes` | admin, encargado | Ocupación (total, por cancha y por día) e ingresos con anticipos simulados |
| `/admin/clientes` | admin, encargado | Clientes frecuentes agrupados por correo |
| `/` | Visitante | Landing con las horas libres de hoy |
| `/privacidad`, `/terminos` | Todos | Aviso de privacidad y términos y condiciones |
| `/sin-conexion` | Todos | Lo que se ve sin Internet (la muestra el service worker) |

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
├── lib/                 cliente de la API, tipos generados, formato y fecha de México
└── pwa/                 service worker (sw.ts), registro, aviso sin conexión, iconos (SVG) y colores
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

## PWA (instalar la app)

Courtify se puede instalar en el celular o la computadora (Chrome, Edge, Android; en iPhone: Compartir › Agregar a inicio).

- **Manifiesto:** `src/app/manifest.ts` → `/manifest.webmanifest`. La app instalada abre en `/reservar`.
- **Service worker:** `src/pwa/sw.ts`, en TypeScript. `pnpm build` lo compila primero (`pnpm sw`) a `public/sw.js`.
  Solo funciona en producción (`pnpm build && pnpm start` o Vercel), no en `pnpm dev`.
- **Qué guarda:** la página `/sin-conexion`, los iconos y los archivos de `/_next/static` (JS, CSS y fuentes).
  **Nunca** guarda `/api`, `/admin` ni páginas con datos.
- **Sin conexión:** cualquier página muestra `/sin-conexion`; si se va el Internet con la página abierta, aparece
  una franja y los botones de reservar y cancelar se apagan.

Probarlo: `pnpm build && pnpm start`, abrir http://localhost:3000 en Chrome → DevTools › **Application**:
*Manifest* (sin errores), *Service workers* (activo) y *Cache storage*. En *Network* marca **Offline** y recarga.

### Regenerar los iconos

Los PNG de `public/iconos/` y `src/app/apple-icon.png` salen de `src/pwa/iconos/icono.svg` (normal) e
`icono-maskable.svg` (fondo completo, para el recorte de Android y el de Apple). Si cambias un SVG, vuelve a exportar
con Chrome (sin instalar nada), por ejemplo desde una página que solo tenga `<img src="icono.svg" width="512">`:

```bash
chrome --headless=new --default-background-color=00000000 --window-size=512,512 --screenshot=icono-512.png pagina.html
```

Tamaños: `icono-192.png` (192), `icono-512.png` (512), `icono-maskable-512.png` (512, del maskable) y `apple-icon.png` (180, del maskable).
`src/app/icon.svg` es una copia de `icono.svg` (el icono de la pestaña).
