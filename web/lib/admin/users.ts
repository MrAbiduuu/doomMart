import "server-only";

import { ObjectId, type Document, type UpdateFilter } from "mongodb";

import { getDb } from "@/lib/db/mongodb";
import { fetchAdminApi } from "./api";

export const APP_ROLE_VALUES = ["buyer", "seller", "admin"] as const;
export type AdminUserRole = (typeof APP_ROLE_VALUES)[number];
export type AdminUserStatus = "active" | "blocked";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  image: string | null;
  createdAt: string | null;
}

export interface AdminUserCounts {
  total: number;
  buyers: number;
  sellers: number;
  admins: number;
}

export interface AdminUsersResult {
  users: AdminUser[];
  total: number;
  counts: AdminUserCounts | null;
  error: string | null;
}

export interface AdminUsersQuery {
  search?: string;
  role?: string;
  status?: string;
  page?: number;
  limit?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toIsoDate(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

function toRole(value: unknown): AdminUserRole {
  return value === "seller" || value === "admin" ? value : "buyer";
}

function toStatus(value: Record<string, unknown>): AdminUserStatus {
  if (value.banned === true || value.blocked === true) {
    return "blocked";
  }
  if (value.status === "blocked" || value.status === "banned") {
    return "blocked";
  }
  return "active";
}

function toIdString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  if (typeof value === "number") {
    return String(value);
  }
  // MongoDB returns ObjectId instances; String() yields the hex id.
  if (value && typeof value === "object") {
    const text = String(value);
    return text && text !== "[object Object]" ? text : null;
  }
  return null;
}

function normalizeUser(value: unknown): AdminUser | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = toIdString(value._id) ?? toIdString(value.id);
  if (!id) {
    return null;
  }
  return {
    id,
    name: typeof value.name === "string" && value.name.trim() ? value.name.trim() : "Unnamed user",
    email: typeof value.email === "string" ? value.email : "",
    role: toRole(value.role),
    status: toStatus(value),
    image: typeof value.image === "string" && value.image ? value.image : null,
    createdAt: toIsoDate(value.createdAt),
  };
}

function extractList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (isRecord(payload)) {
    for (const key of ["users", "data", "items"]) {
      if (Array.isArray(payload[key])) {
        return payload[key];
      }
    }
  }
  return [];
}

const SAFE_USER_PROJECTION = {
  name: 1,
  email: 1,
  role: 1,
  image: 1,
  createdAt: 1,
  banned: 1,
  blocked: 1,
  status: 1,
} as const;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getUsersFromDatabase(options: AdminUsersQuery): Promise<AdminUsersResult> {
  try {
    const db = await getDb();
    const users = db.collection("users");

    const roleFilter =
      options.role === "buyer"
        ? { $or: [{ role: "buyer" }, { role: { $exists: false } }, { role: null }] }
        : options.role
          ? { role: options.role }
          : null;

    const blockedFilter = { $or: [{ banned: true }, { blocked: true }, { status: { $in: ["blocked", "banned"] } }] };
    const statusFilter =
      options.status === "blocked"
        ? blockedFilter
        : options.status === "active"
          ? { $nor: [blockedFilter] }
          : null;

    const searchFilter = options.search
      ? {
          $or: [
            { name: { $regex: escapeRegex(options.search), $options: "i" } },
            { email: { $regex: escapeRegex(options.search), $options: "i" } },
          ],
        }
      : null;

    const clauses = [roleFilter, statusFilter, searchFilter].filter(
      (clause): clause is NonNullable<typeof clause> => clause !== null
    );
    const filter = clauses.length > 0 ? { $and: clauses } : {};

    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;

    const buyerCountFilter = { $or: [{ role: "buyer" }, { role: { $exists: false } }, { role: null }] };

    const [documents, total, totalAll, buyers, sellers, admins] = await Promise.all([
      users
        .find(filter, { projection: SAFE_USER_PROJECTION })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      users.countDocuments(filter),
      users.countDocuments({}),
      users.countDocuments(buyerCountFilter),
      users.countDocuments({ role: "seller" }),
      users.countDocuments({ role: "admin" }),
    ]);

    const normalized = documents
      .map(normalizeUser)
      .filter((user): user is AdminUser => user !== null);

    return {
      users: normalized,
      total,
      counts: { total: totalAll, buyers, sellers, admins },
      error: null,
    };
  } catch {
    return {
      users: [],
      total: 0,
      counts: null,
      error: "Unable to load users right now. Check the database connection.",
    };
  }
}

export async function getAdminUsers(options: AdminUsersQuery = {}): Promise<AdminUsersResult> {
  const query: Record<string, string> = {};
  if (options.search?.trim()) {
    query.q = options.search.trim();
  }
  if (options.role?.trim()) {
    query.role = options.role.trim();
  }
  if (options.status?.trim()) {
    query.status = options.status.trim();
  }
  if (options.page && options.page > 0) {
    query.page = String(options.page);
  }
  if (options.limit && options.limit > 0) {
    query.limit = String(options.limit);
  }

  try {
    const response = await fetchAdminApi("/api/v1/admin/users", query);
    if (response.ok) {
      const payload: unknown = await response.json();
      const rawUsers = extractList(payload);
      const users = rawUsers.map(normalizeUser).filter((user): user is AdminUser => user !== null);
      const container = isRecord(payload) ? payload : null;
      const total =
        container && typeof container.total === "number" ? container.total : users.length;

      let counts: AdminUserCounts | null = null;
      if (container && isRecord(container.counts)) {
        const raw = container.counts;
        counts = {
          total: typeof raw.total === "number" ? raw.total : total,
          buyers: typeof raw.buyers === "number" ? raw.buyers : 0,
          sellers: typeof raw.sellers === "number" ? raw.sellers : 0,
          admins: typeof raw.admins === "number" ? raw.admins : 0,
        };
      }

      // Use the API result when it has data, or when it explicitly reports a real zero.
      if (users.length > 0 || total > 0 || counts?.total) {
        return { users, total, counts, error: null };
      }
      // Fall through to direct DB when the API returns an empty/unexpected shape.
    }
  } catch {
    // Admin users endpoint unavailable: fall back to a direct, read-only query.
  }

  return getUsersFromDatabase(options);
}

export interface UpdateAdminUserRoleResult {
  ok: boolean;
  status: number;
  message: string;
  role?: AdminUserRole;
}

/** Typed wrapper for pushing an entry onto the user's moderation history. */
function moderationPush(entry: Record<string, unknown>): UpdateFilter<Document> {
  return { $push: { moderationHistory: entry } } as unknown as UpdateFilter<Document>;
}

export interface AdminUserStatusResult {
  ok: boolean;
  status: number;
  message: string;
}

/** Blocks or unblocks an account; the last active admin can't be blocked. */
export async function updateAdminUserStatus(id: string, blocked: boolean): Promise<AdminUserStatusResult> {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return { ok: false, status: 400, message: "Invalid user id." };
  }

  try {
    const db = await getDb();
    const users = db.collection("users");
    const _id = new ObjectId(id);

    const target = await users.findOne({ _id }, { projection: { role: 1 } });
    if (!target) {
      return { ok: false, status: 404, message: "User not found." };
    }

    if (blocked && target.role === "admin") {
      const activeAdmins = await users.countDocuments({
        role: "admin",
        banned: { $ne: true },
        blocked: { $ne: true },
        status: { $nin: ["blocked", "banned"] },
      });
      if (activeAdmins <= 1) {
        return { ok: false, status: 409, message: "The last active admin can't be blocked." };
      }
    }

    const now = new Date();
    await users.updateOne(
      { _id },
      { $set: { banned: blocked, blocked, status: blocked ? "blocked" : "active", updatedAt: now } }
    );
    await users.updateOne({ _id }, moderationPush({ action: blocked ? "blocked" : "unblocked", at: now }));

    return { ok: true, status: 200, message: blocked ? "User blocked." : "User unblocked." };
  } catch {
    return { ok: false, status: 500, message: "Unable to update this user. Check the database connection." };
  }
}

export async function updateAdminUserRole(
  id: string,
  role: AdminUserRole
): Promise<UpdateAdminUserRoleResult> {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return { ok: false, status: 400, message: "Invalid user id." };
  }

  try {
    const db = await getDb();
    const users = db.collection("users");
    const _id = new ObjectId(id);

    const target = await users.findOne({ _id }, { projection: { role: 1 } });
    if (!target) {
      return { ok: false, status: 404, message: "User not found." };
    }

    const currentRole = toRole(target.role);
    if (currentRole === role) {
      return { ok: true, status: 200, message: "Role is already set.", role };
    }

    if (currentRole === "admin" && role !== "admin") {
      const admins = await users.countDocuments({ role: "admin" });
      if (admins <= 1) {
        return {
          ok: false,
          status: 409,
          message: "At least one admin account must remain.",
        };
      }
    }

    const now = new Date();
    await users.updateOne({ _id }, { $set: { role, updatedAt: now } });
    await users.updateOne({ _id }, moderationPush({ action: "role_changed", from: currentRole, to: role, at: now }));

    // When demoting FROM seller, also dismiss the seller application so the user
    // no longer gets seller dashboard access.
    if (currentRole === "seller" && role !== "seller") {
      try {
        const db = await getDb();
        const apps = db.collection("sellerapplications");
        const app = await apps.findOne({ userId: id });
        if (app && app.status === "approved") {
          await apps.updateOne({ _id: app._id }, { $set: { status: "rejected", rejectionReason: "User role changed from seller to " + role, reviewedAt: now } });
        }
      } catch {
        // Ignore errors during application dismissal; the role change itself is already applied.
      }
    }

    return { ok: true, status: 200, message: `Role changed to ${role}.`, role };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Unable to update the user role. Check the database connection.",
    };
  }
}
