import type { Metadata } from "next";
import { Terminos } from "@/features/legal";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Reglas de uso de la demo de reservaciones de canchas: reservas, anticipo simulado y cancelación.",
};

export default function PaginaTerminos() {
  return <Terminos />;
}
