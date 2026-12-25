import express, { type Express, type NextFunction, type Request, type Response } from "express";
import router from "./routes/index.ts";

const app: Express = express();

app.use(express.json({ limit: "1mb" }));
app.use("/api/v1", router);
app.get("/", (_req: Request, res: Response) => {
  res.send({ message: "Hello World!" });
});

// Consistent auth/error responses (e.g. malformed JWTs surfaced by middleware).
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err && typeof err === "object" && "name" in err) {
    const name = (err as { name?: string }).name;
    if (name === "JsonWebTokenError" || name === "TokenExpiredError" || name === "NotBeforeError") {
      res.status(401).json({ message: "Invalid or expired token." });
      return;
    }
  }
  res.status(500).json({ message: "Internal server error." });
});

export default app;