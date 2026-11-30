import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { AvisoEscolar } from "@/components/shared/aviso-escolar";
import { Toaster } from "@/components/ui/sonner";
import { NOMBRE_SITIO } from "@/lib/sitio";
import { AvisoSinConexion, COLORES_PWA, RegistrarServiceWorker } from "@/pwa";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  // Cada página pone su título y se le agrega " | Courtify"; la de inicio usa el título por defecto.
  title: { default: `${NOMBRE_SITIO}, reserva de canchas`, template: `%s | ${NOMBRE_SITIO}` },
  description: "Reserva canchas de fútbol sin llamadas ni empalmes. Proyecto escolar con datos ficticios.",
  applicationName: NOMBRE_SITIO,
  // iPhone y iPad: nombre y barra de estado al agregarla a la pantalla de inicio (el icono es app/apple-icon.png).
  appleWebApp: { capable: true, title: NOMBRE_SITIO, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // La página puede ir bajo la muesca del celular; globals.css y la barra del resumen dejan el margen (safe-area).
  viewportFit: "cover",
  // En Android, el teclado encoge la página en lugar de taparla.
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  // La barra del sistema toma el color de la franja de "proyecto escolar", que es lo primero que se ve arriba.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: COLORES_PWA.barraClara },
    { media: "(prefers-color-scheme: dark)", color: COLORES_PWA.barraOscura },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AvisoEscolar />
        <AvisoSinConexion />
        {children}
        {/* Un solo Toaster para toda la web: los avisos cortos ("Código copiado", "Reserva cancelada"). */}
        <Toaster richColors position="top-center" />
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
