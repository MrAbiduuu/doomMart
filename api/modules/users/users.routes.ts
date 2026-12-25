import { Router } from "express";
import usersController from "./users.controller.ts";
import { verifyAdmin, verifyToken } from "../../src/middleware/auth.ts";

export const usersRouter = Router();

usersRouter.get("/me", verifyToken, usersController.getMe);
usersRouter.patch("/me", verifyToken, usersController.updateMe);
usersRouter.get("/admin/users", verifyAdmin, usersController.adminListUsers);
usersRouter.get("/admin/users/:userId", verifyAdmin, usersController.adminGetUser);
usersRouter.patch("/admin/users/:userId/role", verifyAdmin, usersController.adminUpdateRole);
