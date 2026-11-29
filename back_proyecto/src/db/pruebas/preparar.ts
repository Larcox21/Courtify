// Se carga en cada archivo de pruebas: al terminar, cierra las conexiones a la base.
import { afterAll } from "vitest";
import { pool } from "../conexion.js";

afterAll(async () => {
  await pool.end();
});
