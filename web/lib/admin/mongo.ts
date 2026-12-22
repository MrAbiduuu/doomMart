import "server-only";

import { getDb } from "@/lib/db/mongodb";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function toIsoDate(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

export function toStringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function toNumberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SENSITIVE_KEY = /password|secret|token|hash|salt|api[-_]?key|card|cvv|iban|account[-_]?number/i;

/** Drops credential-like fields from a raw admin-only document. */
export function sanitizeRecord(value: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (SENSITIVE_KEY.test(key)) {
      continue;
    }
    clean[key] = entry;
  }
  return clean;
}

/** Read-only database handle for admin pages; null when the DB is unavailable. */
export async function getAdminDb() {
  try {
    return await getDb();
  } catch {
    return null;
  }
}

export async function countSafe(collection: { countDocuments: (filter: Record<string, unknown>) => Promise<number> }, filter: Record<string, unknown> = {}): Promise<number> {
  try {
    return await collection.countDocuments(filter);
  } catch {
    return 0;
  }
}
