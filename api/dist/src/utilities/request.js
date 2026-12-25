import { ObjectId } from "mongodb";
export function param(req, key) {
    const raw = req.params[key];
    const value = Array.isArray(raw) ? raw[0] : raw;
    return value?.trim() || "";
}
export function asObjectId(value) {
    return ObjectId.isValid(value) ? new ObjectId(value) : null;
}
export function idFilter(id) {
    const objectId = asObjectId(id);
    return (objectId ? { _id: objectId } : { _id: id });
}
export function userIdFilter(id) {
    const objectId = asObjectId(id);
    const clauses = [{ _id: id }, { id }];
    if (objectId)
        clauses.unshift({ _id: objectId });
    return { $or: clauses };
}
export function clampInt(value, fallback, min, max) {
    const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
    if (!Number.isFinite(n))
        return fallback;
    return Math.min(max, Math.max(min, Math.floor(n)));
}
