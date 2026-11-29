import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // NODE_ENV=test hace que src/shared/config.ts use DATABASE_URL_TEST.
    env: {
      NODE_ENV: "test",
      SECRETO_REENVIO: "secreto-solo-para-pruebas",
      ORIGENES_PERMITIDOS: "http://localhost:3000",
    },
    globalSetup: ["src/db/pruebas/global.ts"],
    setupFiles: ["src/db/pruebas/preparar.ts"],
    // Todas las pruebas comparten la base de pruebas: se corren de una en una para no pisarse.
    fileParallelism: false,
  },
});
