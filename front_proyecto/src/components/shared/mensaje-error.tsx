import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type Props = {
  mensaje: string;
  titulo?: string;
  /** Si se pasa, aparece el botón "Reintentar". */
  alReintentar?: () => void;
};

/** Estado de error común: qué pasó y, si aplica, un botón para volver a intentar. */
export function MensajeError({ mensaje, titulo = "No se pudo cargar", alReintentar }: Props) {
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>{titulo}</AlertTitle>
      <AlertDescription>
        <p>{mensaje}</p>
        {alReintentar && (
          <Button variant="outline" className="mt-2" onClick={alReintentar}>
            Reintentar
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
