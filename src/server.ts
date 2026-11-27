import { createApp } from "./app.js";
import { env } from "@shared/config/env.js";
import { checkDbConnection, pool } from "@shared/config/db.js";

async function bootstrap() {
  const dbOk = await checkDbConnection();
  if (!dbOk) {
    console.error("❌ No se pudo conectar a la base de datos");
    process.exit(1);
  }
  console.log("✅ Base de datos conectada");

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Servidor escuchando en el puerto ${env.PORT}`);
    console.log(`📦 Entorno: ${env.NODE_ENV}`);
    console.log(`🌐 CORS permitido: ${env.CORS_ORIGIN}`);
  });

  // Cierre limpio
  const shutdown = async () => {
    console.log("\n👋 Cerrando servidor...");
    server.close();
    await pool.end();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch((err) => {
  console.error("💥 Error al arrancar el servidor:", err);
  process.exit(1);
});
