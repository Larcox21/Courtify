# Diagramas (etapa 1: diseño)

| Diagrama | Ver en GitHub | Interactivo / exportable | Imagen para el reporte |
|---|---|---|---|
| Arquitectura | [arquitectura.md](arquitectura.md) | `arquitectura.html` | `img/arquitectura.png` |
| Flujo de reserva (empalme, error y cancelación) | [flujo-reserva.md](flujo-reserva.md) | `flujo-reserva.html` | `img/flujo-reserva.png` |
| Tablas (entidad-relación) | [er-diagrama.md](er-diagrama.md) | `er-diagrama.html` | `img/er-diagrama.png` |
| Endpoints de la API | [endpoints.md](endpoints.md) | — (tabla; se copia al reporte) | — |
| Bocetos de pantallas | [bocetos.md](bocetos.md) | `bocetos.html` | `img/boceto-*.png` |

## Cómo se hicieron

- Los `.md` usan **Mermaid**, que GitHub dibuja solo. Así se revisan los diagramas sin instalar nada.
- Los `.html` de arquitectura, flujo y tablas se generaron con **archify** a partir de `fuentes/*.json`. GitHub no los muestra: hay que descargarlos y abrirlos en el navegador. Tienen el botón **Exportar** (PNG o SVG) y modo claro y oscuro.
- `bocetos.html` es una página HTML sencilla en blanco y negro.

## Cómo volver a generar las imágenes

1. Edita la fuente (`fuentes/<nombre>.json` o `bocetos.html`).
2. Para archify: `node <ruta-de-archify>/bin/archify.mjs finalize <tipo> docs/diagramas/fuentes/<nombre>.json docs/diagramas/<nombre>.html --quality showcase` (`<tipo>`: `architecture`, `sequence` o `erd`).
3. Abre el `.html` y usa **Exportar**. En los bocetos, toma una captura de cada sección (`bocetos.html#reservar`, `#datos`, `#confirmacion`, `#login`, `#panel` o `#reportes` muestran solo esa pantalla).
4. Actualiza también el `.md` para que la versión Mermaid diga lo mismo.
