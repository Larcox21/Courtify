import { Button } from "@/components/ui/button";

export type Opcion = { valor: number; etiqueta: string };

type Props = {
  titulo: string;
  opciones: Opcion[];
  elegida: number | null;
  alElegir: (valor: number) => void;
};

/** Botones para elegir una opción (sede o cancha). El elegido se marca con aria-pressed para el lector de pantalla. */
export function SelectorOpciones({ titulo, opciones, elegida, alElegir }: Props) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-base font-semibold">{titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((opcion) => {
          const activa = opcion.valor === elegida;
          return (
            <Button
              key={opcion.valor}
              type="button"
              variant={activa ? "default" : "outline"}
              aria-pressed={activa}
              className="h-auto min-h-11 rounded-full px-4 whitespace-normal"
              onClick={() => alElegir(opcion.valor)}
            >
              {opcion.etiqueta}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}
