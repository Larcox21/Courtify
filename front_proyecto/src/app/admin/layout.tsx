import type { Metadata } from "next";
import { MarcoPanel } from "@/features/admin";
import { ProveedorSesion, RequiereSesion } from "@/features/auth";

export const metadata: Metadata = { title: "Panel del personal", robots: { index: false } };

/** Todo /admin pide sesión. Sin sesión se muestra el login (y la API rechaza las llamadas con 401). */
export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <ProveedorSesion>
      <RequiereSesion>
        <MarcoPanel>{children}</MarcoPanel>
      </RequiereSesion>
    </ProveedorSesion>
  );
}
