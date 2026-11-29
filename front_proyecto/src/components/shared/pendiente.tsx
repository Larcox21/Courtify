import type { ReactNode } from "react";

/**
 * Hueco visible para un dato real que todavía no tenemos (regla de honestidad del proyecto).
 * Se ve como un espacio por llenar, no como un enlace. Cada uno está anotado en PROGRESO.md.
 */
export function Pendiente({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-sm border border-dashed border-aviso-texto/60 bg-aviso px-1.5 text-aviso-texto [box-decoration-break:clone]">
      [PENDIENTE: {children}]
    </span>
  );
}
