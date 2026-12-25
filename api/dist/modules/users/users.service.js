import { connectToMongoDB } from "../../src/config/database/db.js";
import { HttpError } from "../../src/utilities/http-error.js";
import { userIdFilter } from "../../src/utilities/request.js";
const ALLOWED_ROLES = ["buyer", "seller", "admin"];
const SAFE_USER_PROJECTION = {
    projection: { name: 1, email: 1, image: 1, role: 1, status: 1, blocked: 1, banned: 1, phone: 1, bio: 1, createdAt: 1, updatedAt: 1 },
};
function normalizeRole(value) {
    if (ALLOWED_ROLES.includes(value))
        return value;
    throw new HttpError(400, "A valid role is required.");
}
async function usersCollection() {
    const db = await connectToMongoDB();
    return db.collection("user");
}
async function getPublicProfile(userId) {
    const users = await usersCollection();
    const user = await users.findOne(userIdFilter(userId), SAFE_USER_PROJECTION);
    if (!user)
        return null;
    return { ...user, _id: String(user._id) };
}
async function updateOwnProfile(userId, input) {
    const users = await usersCollection();
    const $set = { updatedAt: new Date() };
    if (typeof input.name === "string" && input.name.trim())
        $set.name = input.name.trim().slice(0, 120);
    if (typeof input.image === "string")
        $set.image = input.image.trim().slice(0, 2000);
    if (typeof input.phone === "string")
        $set.phone = input.phone.trim().slice(0, 40);
    if (typeof input.bio === "string")
        $set.bio = input.bio.trim().slice(0, 1000);
    const result = await users.updateOne(userIdFilter(userId), { $set });
    if (result.matchedCount === 0)
        return null;
    return getPublicProfile(userId);
}
async function listUsers({ page, limit, role, q }) {
    const users = await usersCollection();
    const filter = {};
    if (role && ALLOWED_ROLES.includes(role))
        filter.role = role;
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
async function updateRole(userId, role) {
    const nextRole = normalizeRole(role);
    const users = await usersCollection();
    const result = await users.updateOne(userIdFilter(userId), { $set: { role: nextRole, updatedAt: new Date() } });
    if (result.matchedCount === 0)
        return null;
    return getPublicProfile(userId);
}
export default { getPublicProfile, updateOwnProfile, listUsers, updateRole };
