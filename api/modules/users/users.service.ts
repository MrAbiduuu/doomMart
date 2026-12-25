import { connectToMongoDB } from "../../src/config/database/db.ts";
import { HttpError } from "../../src/utilities/http-error.ts";
import { userIdFilter } from "../../src/utilities/request.ts";

const ALLOWED_ROLES = ["buyer", "seller", "admin"] as const;
type Role = (typeof ALLOWED_ROLES)[number];

const SAFE_USER_PROJECTION = {
  projection: { name: 1, email: 1, image: 1, role: 1, status: 1, blocked: 1, banned: 1, phone: 1, bio: 1, createdAt: 1, updatedAt: 1 },
};

function normalizeRole(value: string): Role {
  if ((ALLOWED_ROLES as readonly string[]).includes(value)) return value as Role;
  throw new HttpError(400, "A valid role is required.");
}

async function usersCollection() {
  const db = await connectToMongoDB();
  return db.collection("users");
}

async function getPublicProfile(userId: string) {
  const users = await usersCollection();
  const user = await users.findOne(userIdFilter(userId), SAFE_USER_PROJECTION);
  if (!user) return null;
  return { ...user, _id: String(user._id) };
}

async function updateOwnProfile(userId: string, input: { name?: string; image?: string; phone?: string; bio?: string }) {
  const users = await usersCollection();
  const $set: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof input.name === "string" && input.name.trim()) $set.name = input.name.trim().slice(0, 120);
  if (typeof input.image === "string") $set.image = input.image.trim().slice(0, 2000);
  if (typeof input.phone === "string") $set.phone = input.phone.trim().slice(0, 40);
  if (typeof input.bio === "string") $set.bio = input.bio.trim().slice(0, 1000);
  const result = await users.updateOne(userIdFilter(userId), { $set });
  if (result.matchedCount === 0) return null;
  return getPublicProfile(userId);
}

async function listUsers({ page, limit, role, q }: { page: number; limit: number; role?: string; q?: string }) {
  const users = await usersCollection();
  const filter: Record<string, unknown> = {};
  if (role && (ALLOWED_ROLES as readonly string[]).includes(role)) filter.role = role;
  if (q?.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\$&");
    const rx = new RegExp(escaped, "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [items, total] = await Promise.all([
    users.find(filter, SAFE_USER_PROJECTION).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    users.countDocuments(filter),
  ]);
  return { items: items.map((u) => ({ ...u, _id: String(u._id) })), total };
}

async function updateRole(userId: string, role: string) {
  const nextRole = normalizeRole(role);
  const users = await usersCollection();
  const result = await users.updateOne(userIdFilter(userId), { $set: { role: nextRole, updatedAt: new Date() } });
  if (result.matchedCount === 0) return null;

  // When demoting FROM seller, also dismiss the seller application so the user
  // no longer gets seller dashboard access.
  if (nextRole !== "seller") {
    const db = await connectToMongoDB();
    const apps = db.collection("sellerapplications");
    const app = await apps.findOne({ userId: userId, status: "approved" });
    if (app) {
      await apps.updateOne({ _id: app._id }, { $set: { status: "rejected", rejectionReason: "User role changed from seller to " + nextRole, reviewedAt: new Date() } });
    }
  }

  return getPublicProfile(userId);
}

export default { getPublicProfile, updateOwnProfile, listUsers, updateRole };
