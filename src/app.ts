// Configures the Express app, middleware, and mounts public/protected routes.
import express from "express";
import bookRoutes from "./modules/books/book.routes";
import borrowerRoutes from "./modules/borrowers/borrowers.routes";
import borrowingRoutes from "./modules/borrowing/borrowing.routes";
import analyticsRoutes from "./modules/analytics/analytics.routes";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";
import { jwtAuth } from "./shared/middlewares/jwtAuth";

const app = express();
app.use(cors());
app.use(express.json());

// Health check endpoint for Docker
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "Bosta Library Management System",
  });
});

app.use("/auth", authRoutes);

app.use("/books", jwtAuth(), bookRoutes);
app.use("/borrowers", jwtAuth(), borrowerRoutes);
app.use("/borrowing", jwtAuth(), borrowingRoutes);
app.use("/analytics", jwtAuth(), analyticsRoutes);

export default app;
