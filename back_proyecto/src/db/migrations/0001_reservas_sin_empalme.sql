-- Impide empalmes DESDE LA BASE DE DATOS, también con dos solicitudes al mismo tiempo.
--
-- Dos reservas activas del mismo espacio y la misma fecha no pueden tener rangos de minutos
-- que se crucen (&&). El rango [inicio, fin) no incluye el final, así que 10:00-12:00 y
-- 12:00-13:00 sí se permiten. Las canceladas no cuentan: cancelar libera el horario.
-- Si alguien intenta guardar un empalme, PostgreSQL responde con el error 23P01
-- y la API lo convierte en un 409 "Horario no disponible".

-- btree_gist permite mezclar "=" (espacio y fecha) con "&&" (rangos) en una sola restricción.
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "reservas"
  ADD CONSTRAINT "reservas_sin_empalme"
  EXCLUDE USING gist (
    "espacio_id" WITH =,
    "fecha" WITH =,
    int4range("inicio_min", "fin_min") WITH &&
  )
  WHERE ("estado" = 'activa');
