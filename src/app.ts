import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "@shared/config/env.js";
import { authRouter } from "@features/auth/presentation/auth.routes.js";
import { errorMiddleware } from "@shared/middleware/error.middleware.js";
import { notFoundMiddleware } from "@shared/middleware/notFound.middleware.js";
import { checkDbConnection, query } from "@shared/config/db.js";
import { coursesRouter } from "@features/courses/presentation/courses.routes.js";
import { enrollmentsRouter } from "@features/enrollments/presentation/enrollments.routes.js";
import { progressRouter } from "@features/progress/presentation/progress.routes.js";
import { lessonsRouter } from "@features/lessons/presentation/lessons.routes.js";
import { quizzesRouter } from "@features/quizzes/presentation/quizzes.routes.js";
import { adminRouter } from "@features/admin/presentation/admin.routes.js";
import { UPLOADS_ROOT } from "@shared/middleware/upload.middleware.js";

export function createApp() {
  const app = express();

  // Seguridad configurada correctamente para permitir iframes (YouTube, PDFs)
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          frameSrc: [
            "'self'",
            "https://www.youtube.com",
            "https://www.youtube-nocookie.com",
            "https://docs.google.com",
          ],
          frameAncestors: [
            "'self'",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
          ],
        },
      },
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  // CORS
  const allowedOrigins = env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }

        const isVercelPreview =
          /^https:\/\/ceb-academy-frontend-[a-z0-9]+-valeleuwu28s-projects\.vercel\.app$/.test(
            origin,
          );

        if (allowedOrigins.includes(origin) || isVercelPreview) {
          return callback(null, true);
        }

        return callback(new Error("Origen no permitido por CORS"));
      },
      credentials: true,
    }),
  );

  // Logs
  if (env.NODE_ENV === "development") {
    app.use(morgan("dev"));
  }

  // Body parser
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get("/api/health", async (_req, res) => {
    const dbOk = await checkDbConnection();
    res.status(dbOk ? 200 : 503).json({
      status: dbOk ? "ok" : "degraded",
      db: dbOk ? "connected" : "disconnected",
      env: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  // Archivos estáticos (uploads)
  app.use(
    "/uploads",
    express.static(UPLOADS_ROOT, {
      maxAge: "7d",
      setHeaders: (res) => {
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      },
    }),
  );

  // Rutas
  app.use("/api/courses", coursesRouter);
  app.use("/api/enrollments", enrollmentsRouter);
  app.use("/api/progress", progressRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/lessons", lessonsRouter);
  app.use("/api/quizzes", quizzesRouter);
  app.use("/api/admin", adminRouter);

  // Endpoint de debug (fuera de otros endpoints)
  app.get("/api/debug", async (_req, res) => {
    const dbInfo = await query<{ db: string; user: string; schema: string }>(
      `SELECT current_database() AS db, current_user AS "user", current_schema() AS schema`,
    );
    const tables = await query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
    );
    res.json({
      dbInfo: dbInfo[0],
      tables: tables.map((t) => t.table_name),
    });
  });

  // 404 y errores (siempre al final)
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
