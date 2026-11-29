import { Landing } from "@/features/landing";

// La página se arma en el servidor y se vuelve a generar cada 5 minutos (las sedes cambian poco).
export const revalidate = 300;

export default function Inicio() {
  return <Landing />;
}
