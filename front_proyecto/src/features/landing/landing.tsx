import { NavegacionPublica } from "@/components/shared/navegacion-publica";
import { Pie } from "@/components/shared/pie";
import { obtenerSedesEnServidor } from "@/lib/api/servidor";
import { Cierre } from "./cierre";
import { ComoReservar } from "./como-reservar";
import { Portada } from "./portada";
import { Reglas } from "./reglas";
import { Sedes } from "./sedes";

/**
 * Landing (/). Las sedes se piden en el servidor (cambian poco y así se ven aunque falle JavaScript);
 * las horas libres las pide el navegador al abrir la página (cambian a cada rato).
 * Si la API no responde, la página se muestra igual, sin la sección de sedes.
 */
export async function Landing() {
  const respuesta = await obtenerSedesEnServidor();
  // Una sede sin canchas activas no se muestra (no tendría precio ni horas libres).
  const sedes = respuesta.ok ? respuesta.datos.filter((s) => s.espacios.length > 0) : null;

  return (
    <>
      <NavegacionPublica />
      <main className="flex-1">
        <Portada sedes={sedes} />
        {sedes && sedes.length > 0 && <Sedes sedes={sedes} />}
        <ComoReservar />
        <Reglas />
        <Cierre />
      </main>
      <Pie />
    </>
  );
}
