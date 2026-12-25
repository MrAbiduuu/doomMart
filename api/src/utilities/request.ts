import { ObjectId, type Filter } from "mongodb";

export function param(req: { params: Record<string, string | string[] | undefined> }, key: string): string {
  const raw = req.params[key];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.trim() || "";
}

export function asObjectId(value: string): ObjectId | null {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

export function idFilter<T extends Record<string, unknown>>(id: string): Filter<T> {
  const objectId = asObjectId(id);
  return (objectId ? { _id: objectId } : { _id: id }) as Filter<T>;
}

export function userIdFilter(id: string): Filter<Record<string, unknown>> {
  const objectId = asObjectId(id);
  const clauses: Record<string, unknown>[] = [{ _id: id }, { id }];
  if (objectId) clauses.unshift({ _id: objectId });
  return { $or: clauses } as Filter<Record<string, unknown>>;
}

export function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
}
