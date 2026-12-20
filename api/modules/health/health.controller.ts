import type { Request, Response } from "express";
import healthService from "./health.service.ts";

const getAllHealths = async (req: Request, res: Response) => {
  const healths = healthService.getAllHealths();
  res.send({ data: healths });
};

export default {
  getAllHealths,
};
