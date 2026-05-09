import express from "express";
import cors from "cors";
import helmet from "helmet";
import videoRoutes from "./routes/video.routes";
import { errorMiddleware } from "./middleware/error.middleware";

export function createServer() {
  const app = express();

  // Middleware de sécurité et utilitaires
  app.use(helmet({
    contentSecurityPolicy: false, // Nécessaire pour le preview AI Studio s'il y a des assets externes
  }));
  app.use(cors());
  app.use(express.json());

  // Routes API
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/videos", videoRoutes);

  // Gestion des erreurs globale
  app.use(errorMiddleware);

  return app;
}
