const express = require("express");
const path = require("path");
const cors = require("cors");

const { env } = require("./src/config/env");
const logger = require("./src/config/logger");
const prisma = require("./src/db/prisma");
const requestLogger = require("./src/middlewares/request.logger");
const { errorHandler, notFoundHandler } = require("./src/middlewares/error.middleware");
const routes = require("./src/routes");

function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

  app.get("/health", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok", service: "backend" });
    } catch (error) {
      logger.error("Health check failed", { error: error.message });
      res.status(500).json({ status: "error", message: "Database unavailable" });
    }
  });

  app.use("/api", routes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

app.listen(env.PORT, () => {
  logger.info(`Backend server running on port ${env.PORT}`);
});

module.exports = { app, createApp };
