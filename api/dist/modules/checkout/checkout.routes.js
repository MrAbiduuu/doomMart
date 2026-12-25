import { Router } from "express";
import checkoutController from "./checkout.controller.js";
import { verifyBuyer } from "../../src/middleware/auth.js";
export const checkoutRouter = Router();
checkoutRouter.post("/sessions", verifyBuyer, checkoutController.createCheckoutSession);
