"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app_1 = __importDefault(require("./app"));
const prisma_1 = require("./lib/prisma");
const PORT = process.env.PORT || 5000;
async function bootstrap() {
    try {
        // Fail loudly at boot if database connection cannot be established
        await prisma_1.prisma.$connect();
        console.log("Database connected successfully.");
        const server = app_1.default.listen(PORT, () => {
            console.log(`FestJunction server running on port ${PORT}`);
        });
        const handleShutdown = async () => {
            console.log("\nGracefully shutting down server...");
            server.close(async () => {
                await prisma_1.prisma.$disconnect();
                console.log("Database connection closed.");
                process.exit(0);
            });
        };
        process.on("SIGINT", handleShutdown);
        process.on("SIGTERM", handleShutdown);
    }
    catch (error) {
        console.error("Failed to connect to the database:", error);
        await prisma_1.prisma.$disconnect();
        process.exit(1);
    }
}
bootstrap();
