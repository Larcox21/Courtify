import type { Metadata } from "next";
import { PaginaSinConexion } from "@/pwa";

// Página estática: el service worker la guarda al instalarse y la muestra cuando no hay Internet.
export const metadata: Metadata = { title: "Sin conexión", robots: { index: false } };

export default function SinConexion() {
  return <PaginaSinConexion />;
}
