# Bocetos de pantallas

> **Estado: propuesta de la etapa 1, pendiente de aprobación.** Fuente: `bocetos.html` (ábrelo en el navegador). Imágenes para el reporte: `img/boceto-*.png`.

Son bocetos en blanco y negro: deciden **qué hay en cada pantalla y cómo cambia de celular a escritorio**. Los colores, la tipografía y los componentes finales (shadcn/ui) se definen en la etapa 4. Los nombres, correos y montos son de relleno.

La landing (`/`), el aviso de privacidad y los términos se diseñan en la etapa 5.

## 1. Reservar: cancha, fecha y horario

![Boceto de reservar](img/boceto-reservar.png)

## 2. Datos del cliente y anticipo simulado

![Boceto de datos y anticipo](img/boceto-datos.png)

## 3. Confirmación con código y cancelación

![Boceto de confirmación y cancelación](img/boceto-confirmacion.png)

## 4. Login del personal

![Boceto de login](img/boceto-login.png)

## 5. Panel: reservas

![Boceto del panel de reservas](img/boceto-panel.png)

## 6. Panel: reportes y clientes frecuentes

![Boceto de reportes](img/boceto-reportes.png)

## Cómo se adapta a cada pantalla

| Ancho | Reservar | Panel |
|---|---|---|
| 360 px (celular) | Pasos uno debajo de otro; resumen en una barra fija abajo | Pestañas arriba y reservas en tarjetas |
| 768 px (tablet) | Calendario y horarios lado a lado; resumen abajo | Tarjetas en dos columnas |
| 1024 px (laptop) | Calendario, horarios y resumen en tres columnas | Menú lateral y tabla |
| 1440 px (escritorio) | Igual que 1024, centrado con ancho máximo (sin estirar) | Tabla con todas las columnas |

Reglas que aplican en todas las pantallas:

- El aviso "Proyecto escolar: no ingreses datos sensibles" siempre está visible.
- Los botones y horarios miden al menos 44 px de alto, para tocarlos con el dedo. Todo se puede usar con teclado y con foco visible.
- Nada depende de pasar el mouse por encima (hover).
- Cada lista tiene estado de carga, vacío y error.
- Sin conexión, `/reservar` muestra que no se puede reservar (etapa 6).
