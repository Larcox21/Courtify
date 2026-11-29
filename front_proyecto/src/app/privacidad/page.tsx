import type { Metadata } from "next";
import { AvisoPrivacidad } from "@/features/legal";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Qué datos recaba el sistema de reservaciones de canchas, para qué y cómo ejercer tus derechos ARCO.",
};

export default function PaginaPrivacidad() {
  return <AvisoPrivacidad />;
}
