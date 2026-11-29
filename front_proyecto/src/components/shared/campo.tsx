import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = ComponentProps<typeof Input> & {
  id: string;
  etiqueta: string;
  /** Mensaje de error de este campo (el que manda la API o el que revisa la pantalla). */
  error?: string;
};

/** Etiqueta + campo + error debajo. El error se anuncia al lector de pantalla (aria-describedby). */
export function Campo({ id, etiqueta, error, ...props }: Props) {
  const idError = `${id}-error`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{etiqueta}</Label>
      <Input id={id} aria-invalid={!!error} aria-describedby={error ? idError : undefined} {...props} />
      {error && (
        <p id={idError} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
