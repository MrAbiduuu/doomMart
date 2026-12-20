import type { Request, Response } from "express";

const getAllHealths = async (req: Request, res: Response) => {
  res.send({ message: "This IS Health Route" });
};

export default {
  getAllHealths,
};
