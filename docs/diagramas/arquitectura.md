# Arquitectura del sistema

> **Estado: propuesta de la etapa 1, pendiente de aprobación.** Versión interactiva y exportable: `arquitectura.html` (botón **Exportar**). Imagen para el reporte: `img/arquitectura.png`. Fuente editable: `fuentes/arquitectura.json`.

Es una arquitectura **cliente–servidor** en tres capas: el navegador (cliente), la web y la API (servidores) y la base de datos.

```mermaid
flowchart LR
    nav["Navegador<br/>celular o computadora"]
    cdn["CDN<br/>archivos de Swagger UI<br/>(versión fija)"]

    subgraph vweb["Vercel: proyecto web"]
        web["front_proyecto<br/>Next.js + shadcn/ui<br/>/ · /reservar · /admin · legales"]
    end

    subgraph vapi["Vercel: proyecto API (función)"]
        app["app.ts (Express)<br/>helmet · sesión · CSRF · límite por IP<br/>validación con Zod"]
        auth["auth<br/>login, sesión, roles"]
        esp["espacios<br/>sedes, canchas, horario"]
        res["reservas<br/>disponibilidad, reservar, cancelar"]
        rep["reportes<br/>ocupación, ingresos, clientes"]
        docs["docs<br/>/api/docs y openapi.json"]
    end

    db[("PostgreSQL<br/>Neon en producción<br/>Docker en local<br/>EXCLUDE sin empalme")]
    pga["pgAdmin<br/>solo en local"]

    nav -- HTTPS --> web
    nav -. carga Swagger UI .-> cdn
    web -- "reenvía /api/*" --> app
    app --> auth & esp & res & rep & docs
    auth -- SQL --> db
    esp -- SQL --> db
    res -- SQL --> db
    rep -- SQL --> db
    pga -. revisa .-> db
```

## Cómo leerlo

| Parte | Qué hace | Dónde corre |
|---|---|---|
| **Navegador** | Muestra la landing, la PWA de reservas y el panel. El service worker guarda solo páginas públicas; nunca `/api`, `/admin` ni datos personales | Celular o computadora del usuario |
| **`front_proyecto`** | Next.js con las páginas `/`, `/reservar`, `/admin`, `/privacidad`, `/terminos` y `/sin-conexion`. Reenvía todo `/api/*` a la API (`rewrites`), así el navegador ve **un solo dominio** y la cookie de sesión no es de terceros | Vercel (proyecto web) |
| **`back_proyecto`** | Express. `app.ts` aplica los middlewares comunes y reparte cada petición a su módulo. **Toda la lógica de negocio y el acceso a la base viven aquí** | Vercel (función) |
| **Base de datos** | PostgreSQL. Impide los empalmes con la restricción `EXCLUDE` | Neon (producción); Docker (desarrollo y pruebas) |
| **pgAdmin** | Para que el desarrollador vea las tablas | Solo en local |

### Módulos del back

| Módulo | Responsabilidad | Tablas |
|---|---|---|
| `auth` | Login con hash, sesión en cookie segura, token CSRF, límite de intentos, roles (`admin`, `encargado`, `consulta`) | `usuarios`, `sesiones`, `limites` |
| `espacios` | Sedes con su horario y bloque, y sus canchas con precio | `sedes`, `espacios` |
| `reservas` | Disponibilidad pública (sin datos personales), reservar, cancelar con código + correo, gestión desde el panel | `reservas` |
| `reportes` | Ocupación, ingresos (anticipos simulados) y clientes frecuentes | lee `reservas` y `espacios` |
| `docs` | Junta los esquemas Zod en el OpenAPI y sirve Swagger UI | — |

Dentro de cada módulo el flujo es **rutas → controlador → servicio → repositorio**. Solo el repositorio consulta la base, siempre con consultas parametrizadas (Drizzle).

### Decisiones que se ven en el diagrama

- **Un solo dominio:** el navegador nunca llama directo a la API; la web la reenvía. Así la cookie de sesión es "de primera parte" y no la bloquean los navegadores.
- **IP real:** al reenviar, la API podría ver la IP del servidor de la web. La web agrega la IP del visitante junto con un secreto compartido; la API solo confía en esa IP si el secreto coincide (si no, usa la que le entrega Vercel). Se mide en el primer despliegue (etapa 3).
- **Nada en memoria:** la API corre como función, así que las sesiones y los contadores de intentos se guardan en la base (`sesiones`, `limites`).
- **Tipos compartidos sin copiar código:** el front genera sus tipos desde `openapi.json` con `openapi-typescript`.
- **Swagger UI desde un CDN** con versión fija, para evitar la pantalla en blanco en Vercel.
