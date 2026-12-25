import { Router } from "express";
import checkoutController from "./checkout.controller.ts";
import { verifyBuyer } from "../../src/middleware/auth.ts";

export const checkoutRouter = Router();
checkoutRouter.post("/sessions", verifyBuyer, checkoutController.createCheckoutSession);