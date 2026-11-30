# CLAUDE.md (front_proyecto)

Reglas de esta carpeta. Las generales están en el `CLAUDE.md` de la raíz.

## Comandos

```bash
pnpm dev            # web en http://localhost:3000 (necesita la API en API_URL, por defecto localhost:4000)
pnpm build          # compila el service worker (pnpm sw) y luego la web (lo que corre Vercel)
pnpm sw             # solo el service worker: src/pwa/sw.ts → public/sw.js (generado, fuera de Git)
pnpm typecheck      # tipos de rutas de Next + tsc --noEmit (web y service worker)
pnpm api:tipos      # regenera src/lib/api/esquema.d.ts desde http://localhost:4000/api/openapi.json
pnpm dlx shadcn@latest add <componente>   # agrega un componente de shadcn/ui (solo los que se usen)
```

## Reglas

- Next.js 16 (App Router) + React 19 + Tailwind 4 + shadcn/ui (Radix, preset Nova). TypeScript `strict`, sin archivos `.js`.
- TypeScript 5.9 aquí (Next.js compila con la API clásica de TypeScript); el back usa TypeScript 7.
- El navegador solo llama a `/api/...` en el dominio de la web: `next.config.ts` lo reenvía a `API_URL`.
  `src/proxy.ts` agrega la IP del visitante con el secreto `SECRETO_REENVIO`. No llames a la API por su dominio.
- Los tipos de la API salen **solo** de `src/lib/api/esquema.d.ts` (generado). No copies tipos a mano ni importes código del back.
  Después de cambiar un esquema en el back: levanta la API y corre `pnpm api:tipos`.
- Todas las llamadas pasan por `src/lib/api/cliente.ts` (`api` + `pedir()`), que pone el token CSRF y convierte errores
  (incluido "sin conexión") en un `Resultado`. El token CSRF vive solo en memoria.
- Única excepción: `src/lib/api/servidor.ts` pide **solo datos públicos** (las sedes) desde el servidor de Next, directo a `API_URL`.
  La landing (`/`) se regenera cada 5 min (`revalidate = 300`); si la API no responde, se muestra sin la sección de sedes.
- Las páginas de `src/app` solo componen features (`src/features/{landing,reservas,legal,auth,admin}`); cada feature exporta lo público en su `index.ts`.
- `/reservar?cancha=ID&fecha=AAAA-MM-DD` abre el formulario en esa cancha y ese día (lo usa la landing); si no sirven, se ignoran.
- El nombre del sitio (Courtify) y los datos del responsable del aviso de privacidad viven solo en `src/lib/sitio.ts`.
- Un dato real que falta se muestra con `<Pendiente>` (`components/shared/pendiente.tsx`) y se anota en `PROGRESO.md`.
- La landing y las páginas legales siguen las reglas de `/hallmark`: el sello y las decisiones están al inicio de `globals.css`.
- Colores y tipografía **solo** en `src/app/globals.css` (el modo oscuro sigue al sistema). No pongas colores sueltos en los componentes.
- Botones, campos y horarios miden al menos 44 px de alto (ya ajustado en `components/ui`). Nada depende de hover.
- Fechas y horas: `src/lib/fecha-mx.ts` (hoy y ahora en `America/Mexico_City`) y `src/lib/formato.ts`. La API revisa todo de nuevo.
- Un solo `<Toaster />` (Sonner) en `app/layout.tsx`; `toast()` solo desde manejadores de clic.
- Revisa cada pantalla a 360, 768, 1024 y 1440 px sin desplazamiento horizontal.
- Seguridad (etapa 7): `next.config.ts` manda CSP y otros encabezados en todas las páginas, menos `/api` (trae los de la API).
  Solo se cargan archivos del propio dominio: no agregues scripts, fuentes ni imágenes de otros sitios sin cambiar la CSP.
  Nunca uses `dangerouslySetInnerHTML`. Ver `docs/seguridad.md`.

## PWA (`src/pwa`, etapa 6)

- `app/manifest.ts` (alcance `/`, abre en `/reservar`) e iconos en `public/iconos/` + `app/apple-icon.png` + `app/icon.svg`.
  Los PNG salen de `src/pwa/iconos/*.svg` (cómo regenerarlos: `README.md`). Colores en hex en `src/pwa/colores.ts`
  (son los de `globals.css`; el manifiesto no acepta variables CSS).
- Service worker **sin librería**: `src/pwa/sw.ts` con su propio `tsconfig.sw.json` (tipos de WebWorker). El `tsconfig.json`
  principal lo excluye. Se registra solo en producción; en `pnpm dev` se quita cualquiera que haya quedado.
- El service worker **nunca** guarda `/api`, `/admin` ni páginas. Solo guarda `/sin-conexion`, los iconos y `/_next/static`.
  Si cambias lo que se guarda al instalar, sube `VERSION` en `sw.ts`.
- Sin conexión no se reserva ni se cancela: `useEnLinea()` apaga esos botones y `AvisoSinConexion` (en el layout) lo dice.
- Para probar la PWA: `pnpm build && pnpm start` y Chrome DevTools › Application (Manifest, Service workers, Cache storage).
