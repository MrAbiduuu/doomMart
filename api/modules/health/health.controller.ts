import type { Request, Response } from "express";
import { ok } from "../../src/utilities/api-response.ts";
import healthService from "./health.service.ts";

const getHealth = async (_req: Request, res: Response) => {
  const data = await healthService.getHealth();
  res.json(ok(data, "API is healthy."));
};

export default { getHealth };
