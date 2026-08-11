import express, { Application, Request, Response } from "express";
import cors from "cors";
import router from "./routes";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";

const app: Application = express();

// 1. Parsing and Security Middlewares: Must run before route handlers to parse incoming payloads and headers.
app.use(cors());
app.use(express.json());

// Root health check endpoint
app.get("/", (req: Request, res: Response) => {
  res
    .status(200)
    .json({ success: true, message: "FestJunction API is running" });
});

// 2. Application Routes: All domain logic handlers mounted under the /api prefix.
app.use("/api", router);

/*
  MIDDLEWARE ORDERING MATTERS:
  - 'notFound' catches any request that didn't match an defined route above and passes a 404 error down.
  - 'errorHandler' MUST be mounted last with 4 parameters (err, req, res, next) so Express recognizes it 
    as the global error trap for all synchronous and catchAsync errors passed via next(err).
*/
app.use(notFound);
app.use(errorHandler);

export default app;
