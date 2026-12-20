import type { Products } from "./products.model.ts";

const getAllProducts = (): Products => {
  return { message: "This IS Products Route" };
};

export default {
  getAllProducts,
};
