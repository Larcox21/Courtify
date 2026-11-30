import Link from "next/link";
import { Pendiente } from "@/components/shared/pendiente";
import { NOMBRE_SITIO, RESPONSABLE } from "@/lib/sitio";
import { DocumentoLegal, Lista, Seccion } from "./documento-legal";

// Texto de la ley consultado el 2026-11-29 en el PDF de la Cámara de Diputados (texto vigente, última reforma DOF 14-11-2025).
const LEY_URL = "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf";

/**
 * Aviso de privacidad integral. Sigue el artículo 15 de la LFPDPPP (lo que debe contener, como mínimo)
 * y describe solo lo que el sistema hace de verdad. Los datos del responsable vienen de lib/sitio.ts;
 * lo que todavía falta va como <Pendiente>.
 */
export function AvisoPrivacidad() {
  return (
    <DocumentoLegal
      titulo="Aviso de privacidad"
      actualizado="29 de noviembre de 2026"
      resumen={
        <p>
          <strong>Es un proyecto escolar con datos ficticios.</strong> No escribas tu nombre, correo ni teléfono reales:
          usa datos de ejemplo. Aun así, el sitio trata los datos como si fueran reales y aquí explicamos cómo.
        </p>
      }
    >
      <p>
        Este aviso explica qué datos personales recaba {NOMBRE_SITIO}, para qué los usa y cómo puedes ejercer tus derechos,
        según la{" "}
        <a href={LEY_URL} className="enlace" target="_blank" rel="noreferrer">
          Ley Federal de Protección de Datos Personales en Posesión de los Particulares
        </a>{" "}
        (publicada en el Diario Oficial de la Federación el 20 de marzo de 2025).
      </p>

      <Seccion id="responsable" titulo="Quién es responsable de tus datos">
        <p>
          El responsable es {RESPONSABLE.nombre}, estudiante del Instituto Tecnológico de Puebla, que hizo{" "}
          {NOMBRE_SITIO} como proyecto de la materia Introducción a las TIC (TIP-1017).
        </p>
        <p>
          Domicilio para recibir avisos: {RESPONSABLE.domicilio}. Correo de contacto:{" "}
          <a href={`mailto:${RESPONSABLE.correo}`} className="enlace break-all">
            {RESPONSABLE.correo}
          </a>
          .
        </p>
      </Seccion>

      <Seccion id="datos" titulo="Qué datos recabamos">
        <Lista>
          <li>
            <strong>Si reservas:</strong> tu nombre, tu correo y, si lo das, tu teléfono. También la sede, la cancha, la
            fecha, el horario y los montos simulados de la reserva. Tu código de reserva no se guarda tal cual, solo una
            huella cifrada (hash) que sirve para comprobarlo.
          </li>
          <li>
            <strong>Si eres del personal:</strong> tu nombre, tu correo, tu rol y tu sede. La contraseña se guarda solo
            cifrada (hash) y la sesión dura como máximo 8 horas.
          </li>
          <li>
            <strong>De cualquier visita:</strong> la dirección IP, solo para limitar los intentos de entrar al panel, de
            reservar y de cancelar (contra el spam). Se guarda junto a un contador, y los contadores de más de un día se
            borran cada vez que alguien del personal entra al panel.
          </li>
        </Lista>
        <p>
          No pedimos datos personales sensibles ni datos de tarjeta. No usamos cookies de publicidad ni de análisis: la
          única cookie es la de la sesión del personal.
        </p>
      </Seccion>

      <Seccion id="finalidades" titulo="Para qué los usamos">
        <p>Para lo que hace falta para darte el servicio:</p>
        <Lista>
          <li>Registrar tu reserva y evitar que otra persona aparte el mismo horario.</li>
          <li>Permitirte cancelar con tu código y tu correo.</li>
          <li>Que el personal de la sede vea y administre sus reservas.</li>
          <li>Proteger el sitio contra el abuso y los intentos de entrar sin permiso.</li>
        </Lista>
        <p>
          Y para una finalidad que <strong>no</strong> es indispensable: los reportes del panel (ocupación, anticipos
          simulados y clientes frecuentes, que cuenta cuántas reservas tiene cada correo). Si no quieres que tus datos se
          usen para esto, escríbenos (ver la sección de derechos).
        </p>
        <p>No usamos tus datos para publicidad ni los vendemos.</p>
      </Seccion>

      <Seccion id="quien-los-ve" titulo="Quién los ve">
        <Lista>
          <li>El personal de la sede donde reservaste y el administrador del sistema.</li>
          <li>
            Nadie más en la web pública: la consulta de horarios libres solo dice si una hora está libre, nunca quién la
            reservó.
          </li>
          <li>
            Nuestros proveedores de hospedaje, Vercel (la web y la API) y Neon (la base de datos), con servidores en
            Estados Unidos. Tratan los datos por cuenta del responsable, como personas encargadas (artículo 2, fracción
            XII), y pueden registrar datos técnicos de las visitas según sus propias políticas.
          </li>
        </Lista>
        <p>No transferimos tus datos a terceros.</p>
      </Seccion>

      <Seccion id="limitar" titulo="Cómo limitar su uso">
        <Lista>
          <li>El teléfono es opcional: puedes reservar sin darlo.</li>
          <li>Puedes cancelar tu reserva cuando quieras, hasta 2 horas antes, desde la página de cancelar.</li>
          <li>Puedes pedirnos que dejemos de usar tus datos para los reportes o que borremos tus reservas.</li>
        </Lista>
      </Seccion>

      <Seccion id="derechos" titulo="Tus derechos (ARCO)">
        <p>
          Puedes pedir <strong>acceso</strong> a tus datos, su <strong>rectificación</strong> si están mal, su{" "}
          <strong>cancelación</strong> o tu <strong>oposición</strong> a que los usemos. Escribe a{" "}
          <a href={`mailto:${RESPONSABLE.correo}`} className="enlace break-all">
            {RESPONSABLE.correo}
          </a>{" "}
          con:
        </p>
        <Lista>
          <li>Tu nombre y el correo con el que reservaste.</li>
          <li>Qué derecho quieres ejercer y, si es una rectificación, qué dato hay que cambiar.</li>
          <li>Tu código de reserva, si lo tienes.</li>
        </Lista>
        <p>
          Te respondemos en un máximo de 20 días hábiles y, si procede, lo hacemos efectivo dentro de los 15 días hábiles
          siguientes (artículo 31). Para darte acceso a tus datos primero confirmamos tu identidad.
        </p>
        <p>
          Si no te respondemos o no estás de acuerdo con la respuesta, puedes acudir a la Secretaría Anticorrupción y
          Buen Gobierno, la autoridad que aplica esta ley (artículos 2, fracción XV, y 40).
        </p>
      </Seccion>

      <Seccion id="conservacion" titulo="Cuánto tiempo los guardamos">
        <p>
          Las reservas se guardan mientras exista la demo. <Pendiente>cuándo se borran los datos de la demo (por ejemplo,
          al terminar el semestre)</Pendiente>
        </p>
      </Seccion>

      <Seccion id="cambios" titulo="Cambios a este aviso">
        <p>
          Si cambia este aviso, publicaremos la nueva versión en esta misma página con su fecha de actualización arriba.
          Consulta también los <Link href="/terminos" className="enlace">términos y condiciones</Link>.
        </p>
      </Seccion>
    </DocumentoLegal>
  );
}
