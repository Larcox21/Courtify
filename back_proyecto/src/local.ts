/** Arranca la API en tu computadora (pnpm dev). En Vercel NO se usa: allá se usa la app de src/app.ts. */
import app from "./app.js";
import { config } from "./shared/config.js";

app.listen(config.puerto, () => {
  console.log(`API en http://localhost:${config.puerto}/api (Swagger: /api/docs)`);
});
