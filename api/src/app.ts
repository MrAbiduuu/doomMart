import express, { type Express, type Request, type Response } from "express";
import router from "./routes/index.ts";

const app: Express = express();

app.use(express.json({ limit: "1mb" }));
app.use("/api/v1", router);
app.get("/", (_req: Request, res: Response) => {
  res.send({ message: "Hello World!" });
});

export default app;