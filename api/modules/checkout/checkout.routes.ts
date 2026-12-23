import { Router } from "express";
import checkoutController from "./checkout.controller.ts";

export const checkoutRouter = Router();
checkoutRouter.post("/sessions", checkoutController.createCheckoutSession);