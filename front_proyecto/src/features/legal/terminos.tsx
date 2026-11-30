import Link from "next/link";
import { DIAS_DE_ANTICIPACION, MAX_BLOQUES, PORCENTAJE_ANTICIPO } from "@/features/reservas";
import { NOMBRE_SITIO, RESPONSABLE } from "@/lib/sitio";
import { DocumentoLegal, Lista, Seccion } from "./documento-legal";

/** Términos y condiciones de la demo. Solo describe reglas que el sistema aplica de verdad. */
export function Terminos() {
  return (
    <DocumentoLegal
      titulo="Términos y condiciones"
      actualizado="29 de noviembre de 2026"
      resumen={
        <p>
          <strong>Es una demo escolar.</strong> Una reserva hecha aquí no aparta una cancha real, no se cobra nada y
          nunca pedimos datos de tarjeta.
        </p>
      }
    >
      <p>
        Al usar este sitio aceptas estas condiciones y el{" "}
        <Link href="/privacidad" className="enlace">
          aviso de privacidad
        </Link>
        .
      </p>

      <Seccion id="que-es" titulo="Qué es este sitio">
        <p>
          {NOMBRE_SITIO} es un proyecto de la materia Introducción a las TIC (TIP-1017) del Instituto Tecnológico de
          Puebla, hecho por {RESPONSABLE.nombre}. No es un
          servicio comercial ni el sitio oficial de las sedes que aparecen. Las direcciones, los horarios y los precios
          son de ejemplo, y los datos guardados son ficticios.
        </p>
      </Seccion>

      <Seccion id="reservas" titulo="Cómo funcionan las reservas">
        <Lista>
          <li>
            Una reserva dura de 1 a {MAX_BLOQUES} horas seguidas, empieza en punto y debe estar dentro del horario de la
            sede.
          </li>
          <li>Se puede reservar desde hoy hasta {DIAS_DE_ANTICIPACION} días adelante; una hora que ya empezó no se puede apartar.</li>
          <li>Las horas se cuentan en la hora del centro de México (America/Mexico_City).</li>
          <li>
            Si dos personas piden el mismo horario, solo la primera que llega a la base de datos lo obtiene. A la otra se
            le avisa que el horario ya no está disponible.
          </li>
        </Lista>
      </Seccion>

      <Seccion id="anticipo" titulo="Anticipo simulado">
        <p>
          El total y el anticipo del {PORCENTAJE_ANTICIPO} % se calculan para mostrar cómo funcionaría el cobro, pero el
          pago es <strong>simulado</strong>: no se cobra nada, no hay pasarela de pago y el sitio nunca te pedirá datos de
          tarjeta. Si alguien te los pide en nombre de este sitio, no los des.
        </p>
      </Seccion>

      <Seccion id="cancelar" titulo="Cancelar una reserva">
        <Lista>
          <li>
            Puedes cancelar hasta 2 horas antes del inicio, en{" "}
            <Link href="/reservar/cancelar" className="enlace">
              la página de cancelar
            </Link>
            , con tu código y el correo con el que reservaste.
          </li>
          <li>El código se muestra una sola vez, al confirmar. Guárdalo: no lo podemos recuperar.</li>
          <li>El personal de la sede también puede cancelar una reserva. Una reserva cancelada libera el horario.</li>
        </Lista>
      </Seccion>

      <Seccion id="uso" titulo="Uso permitido">
        <Lista>
          <li>Usa datos ficticios. No escribas datos personales reales ni sensibles.</li>
          <li>
            No intentes saturar el sitio ni entrar donde no tienes permiso. Hay un límite de intentos por dirección IP
            para entrar al panel, reservar y cancelar.
          </li>
          <li>Las reservas de prueba pueden borrarse en cualquier momento.</li>
        </Lista>
      </Seccion>

      <Seccion id="garantias" titulo="Sin garantías">
        <p>
          Como demo escolar, el sitio puede fallar, cambiar o dejar de estar disponible sin aviso, y su base de datos puede
          reiniciarse.
        </p>
      </Seccion>

      <Seccion id="contacto" titulo="Cambios y contacto">
        <p>
          Si cambian estos términos, la nueva versión aparece en esta página con su fecha. Dudas:{" "}
          <a href={`mailto:${RESPONSABLE.correo}`} className="enlace break-all">
            {RESPONSABLE.correo}
          </a>
          .
        </p>
      </Seccion>
    </DocumentoLegal>
  );
}
