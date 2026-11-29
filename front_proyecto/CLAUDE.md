# CLAUDE.md (front_proyecto)

Reglas de esta carpeta. Las generales están en el `CLAUDE.md` de la raíz.

## Comandos

```bash
pnpm dev            # web en http://localhost:3000 (necesita la API en API_URL, por defecto localhost:4000)
pnpm build          # compilación de producción (la que corre Vercel)
pnpm typecheck      # tipos de rutas de Next + tsc --noEmit
pnpm api:tipos      # regenera src/lib/api/esquema.d.ts desde http://localhost:4000/api/openapi.json
```

## Reglas

- Next.js 16 (App Router) + React 19 + Tailwind 4. TypeScript `strict`, sin archivos `.js` (`allowJs: false`).
- TypeScript 5.9 aquí (Next.js compila con la API clásica de TypeScript); el back usa TypeScript 7.
- El navegador solo llama a `/api/...` en el dominio de la web: `next.config.ts` lo reenvía a `API_URL`.
  `src/proxy.ts` agrega la IP del visitante con el secreto `SECRETO_REENVIO`. No llames a la API por su dominio.
- Los tipos de la API salen **solo** de `src/lib/api/esquema.d.ts` (generado). No copies tipos a mano ni importes código del back.
  Después de cambiar un esquema en el back: levanta la API y corre `pnpm api:tipos`.
- Las páginas de `src/app` solo componen features (`src/features/...`). Colores y tipografía en `src/app/globals.css`.
- shadcn/ui se instala en la etapa 4 (todavía no hay componentes).
