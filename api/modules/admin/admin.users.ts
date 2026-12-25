import type { Request, Response } from "express";
import { collection as db } from "../../src/config/database/db.ts";

const ROLE_VALUES = ["buyer", "seller", "admin"] as const;

function escapeRegex(value: string): string {
  // Strip regex metacharacters for a safe simple contains search.
  return value.replace(/[^a-zA-Z0-9 _@.\-]/g, "");
}

function toStatus(doc: Record<string, unknown>): "active" | "blocked" {
  if (doc.banned === true || doc.blocked === true) return "blocked";
  if (doc.status === "blocked" || doc.status === "banned") return "blocked";
  return "active";
}

function toRole(value: unknown): "buyer" | "seller" | "admin" {
  return value === "seller" || value === "admin" ? value : "buyer";
}

export async function listUsers(req: Request, res: Response) {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const role = typeof req.query.role === "string" ? req.query.role.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit ?? "10"), 10) || 10));

  const roleFilter =
    role === "buyer"
      ? { $or: [{ role: "buyer" }, { role: { $exists: false } }, { role: null }] }
      : (ROLE_VALUES as readonly string[]).includes(role)
        ? { role }
        : null;

  const blockedFilter = { $or: [{ banned: true }, { blocked: true }, { status: { $in: ["blocked", "banned"] } }] };
  const statusFilter = status === "blocked" ? blockedFilter : status === "active" ? { $nor: [blockedFilter] } : null;
  const searchFilter = q
    ? { $or: [{ name: { $regex: escapeRegex(q), $options: "i" } }, { email: { $regex: escapeRegex(q), $options: "i" } }] }
    : null;

  const clauses = [roleFilter, statusFilter, searchFilter].filter(Boolean) as Record<string, unknown>[];
  const filter = clauses.length > 0 ? { $and: clauses } : {};

  const users = db.collection("users");
  const buyerCountFilter = { $or: [{ role: "buyer" }, { role: { $exists: false } }, { role: null }] };

  const [docs, total, totalAll, buyers, sellers, admins] = await Promise.all([
    users
      .find(filter, { projection: { name: 1, email: 1, role: 1, image: 1, createdAt: 1, banned: 1, blocked: 1, status: 1 } })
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

  res.json({
    users: docs.map((d) => ({
      id: String(d._id),
      name: typeof d.name === "string" && d.name.trim() ? d.name : "Unnamed user",
      email: typeof d.email === "string" ? d.email : "",
      role: toRole(d.role),
      status: toStatus(d as Record<string, unknown>),
      image: typeof d.image === "string" ? d.image : null,
      createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : null,
    })),
    total,
    counts: { total: totalAll, buyers, sellers, admins },
    page,
    limit,
  });
}
