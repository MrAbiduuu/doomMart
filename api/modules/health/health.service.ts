import type { Healths } from "./health.model.ts";

const getAllHealths = (): Healths => {
  return { message: "This IS Health Route" };
};

export default {
  getAllHealths,
};
