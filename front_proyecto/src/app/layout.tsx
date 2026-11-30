import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { AvisoEscolar } from "@/components/shared/aviso-escolar";
import { Toaster } from "@/components/ui/sonner";
import { NOMBRE_SITIO } from "@/lib/sitio";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  // Cada página pone su título y se le agrega " | Courtify"; la de inicio usa el título por defecto.
  title: { default: `${NOMBRE_SITIO}, reserva de canchas`, template: `%s | ${NOMBRE_SITIO}` },
  description: "Reserva canchas de fútbol sin llamadas ni empalmes. Proyecto escolar con datos ficticios.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AvisoEscolar />
        {children}
        {/* Un solo Toaster para toda la web: los avisos cortos ("Código copiado", "Reserva cancelada"). */}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
