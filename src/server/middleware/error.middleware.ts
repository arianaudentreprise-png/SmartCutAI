import { Request, Response, NextFunction } from "express";

export const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("❌ Backend Error:", err);
  
  const status = err.status || 500;
  const message = err.message || "Erreur interne du serveur";
  
  res.status(status).json({
    error: message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined
  });
};
