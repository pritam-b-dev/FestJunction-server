import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { prisma } from "./lib/prisma";

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    // Fail loudly at boot if database connection cannot be established
    await prisma.$connect();
    console.log("Database connected successfully.");

    const server = app.listen(PORT, () => {
      console.log(`FestJunction server running on port ${PORT}`);
    });

    const handleShutdown = async () => {
      console.log("\nGracefully shutting down server...");
      server.close(async () => {
        await prisma.$disconnect();
        console.log("Database connection closed.");
        process.exit(0);
      });
    };

    process.on("SIGINT", handleShutdown);
    process.on("SIGTERM", handleShutdown);
  } catch (error) {
    console.error("Failed to connect to the database:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

bootstrap();
