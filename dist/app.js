"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const routes_1 = __importDefault(require("./routes"));
const notFound_1 = require("./middlewares/notFound");
const errorHandler_1 = require("./middlewares/errorHandler");
const app = (0, express_1.default)();
// 1. Parsing and Security Middlewares: Must run before route handlers to parse incoming payloads and headers.
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Root health check endpoint
app.get("/", (req, res) => {
    res
        .status(200)
        .json({ success: true, message: "FestJunction API is running" });
});
// 2. Application Routes: All domain logic handlers mounted under the /api prefix.
app.use("/api", routes_1.default);
/*
  MIDDLEWARE ORDERING MATTERS:
  - 'notFound' catches any request that didn't match an defined route above and passes a 404 error down.
  - 'errorHandler' MUST be mounted last with 4 parameters (err, req, res, next) so Express recognizes it
    as the global error trap for all synchronous and catchAsync errors passed via next(err).
*/
app.use(notFound_1.notFound);
app.use(errorHandler_1.errorHandler);
exports.default = app;
