import { asyncHandler } from "../../src/utilities/async-handler.js";
import { HttpError } from "../../src/utilities/http-error.js";
import { clampInt, param } from "../../src/utilities/request.js";
import { ok } from "../../src/utilities/api-response.js";
import usersService from "./users.service.js";
const getMe = asyncHandler(async (req, res) => {
    if (!req.auth)
        throw new HttpError(401, "Authentication required.");
    const user = await usersService.getPublicProfile(req.auth.id);
    if (!user)
        throw new HttpError(404, "User not found.");
    res.json(ok(user));
});
const updateMe = asyncHandler(async (req, res) => {
    if (!req.auth)
        throw new HttpError(401, "Authentication required.");
    const body = (req.body ?? {});
    const user = await usersService.updateOwnProfile(req.auth.id, {
        name: typeof body.name === "string" ? body.name : undefined,
        image: typeof body.image === "string" ? body.image : undefined,
        phone: typeof body.phone === "string" ? body.phone : undefined,
        bio: typeof body.bio === "string" ? body.bio : undefined,
    });
    if (!user)
        throw new HttpError(404, "User not found.");
    res.json(ok(user, "Profile updated."));
});
const adminListUsers = asyncHandler(async (req, res) => {
    const page = clampInt(req.query.page, 1, 1, 500);
    const limit = clampInt(req.query.limit, 20, 1, 100);
    const role = typeof req.query.role === "string" ? req.query.role : undefined;
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const result = await usersService.listUsers({ page, limit, role, q });
    res.json(ok(result.items, undefined, { page, limit, total: result.total, totalPages: Math.max(1, Math.ceil(result.total / limit)) }));
});
const adminGetUser = asyncHandler(async (req, res) => {
    const user = await usersService.getPublicProfile(param(req, "userId"));
    if (!user)
        throw new HttpError(404, "User not found.");
    res.json(ok(user));
});
const adminUpdateRole = asyncHandler(async (req, res) => {
    const role = typeof req.body?.role === "string" ? String(req.body.role) : "";
    const user = await usersService.updateRole(param(req, "userId"), role);
    if (!user)
        throw new HttpError(404, "User not found.");
    res.json(ok(user, "User role updated."));
});
export default { getMe, updateMe, adminListUsers, adminGetUser, adminUpdateRole };
