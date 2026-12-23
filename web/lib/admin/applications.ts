import "server-only";

import { fetchAdminApi } from "./api";
import { getAdminDb, isRecord, sanitizeRecord, toIsoDate, toStringValue } from "./mongo";

export interface AdminApplication {
  id: string;
  applicantName: string;
  applicantEmail: string;
  storeName: string;
  description: string;
  status: string;
  createdAt: string | null;
  rejectionReason: string | null;
}

export interface AdminApplicationCounts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface AdminApplicationsResult {
  applications: AdminApplication[];
  total: number;
  counts: AdminApplicationCounts | null;
  error: string | null;
}

export interface AdminApplicationsQuery {
  status?: string;
  page?: number;
  limit?: number;
}

function pickString(source: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = toStringValue(source[key]);
    if (value) {
      return value;
    }
  }
  return "";
}

function normalizeApplication(value: unknown): AdminApplication | null {
  if (!isRecord(value)) {
    return null;
  }
  // Raw Mongo documents hold `_id` as an ObjectId, API payloads as a string.
  const id =
    value._id != null
      ? String(value._id)
      : typeof value.id === "string"
        ? value.id
        : null;
  if (!id) {
    return null;
  }

  const nestedUser = isRecord(value.user) ? value.user : null;
  const combined = nestedUser ? { ...nestedUser, ...value, user: nestedUser } : value;

  return {
    id,
    applicantName: pickString(combined, ["name", "fullName", "applicantName", "userName", "displayName"]) || "Unknown applicant",
    applicantEmail: pickString(combined, ["email", "applicantEmail", "userEmail"]),
    storeName: pickString(combined, ["storeName", "shopName", "brandName", "store"]),
    description: pickString(combined, ["storeDescription", "description", "bio", "message", "motivation", "reason"]),
    status: pickString(combined, ["status", "applicationStatus"]) || "pending",
    createdAt: toIsoDate(value.createdAt ?? value.appliedAt ?? value.submittedAt),
    rejectionReason: pickString(combined, ["rejectionReason", "adminReason", "reviewNote"]) || null,
  };
}

async function getApplicationsFromDatabase(options: AdminApplicationsQuery): Promise<AdminApplicationsResult> {
  const db = await getAdminDb();
  if (!db) {
    return { applications: [], total: 0, counts: null, error: "Unable to load seller applications right now." };
  }

  const applications = db.collection("sellerapplications");
  const filter = options.status ? { status: options.status } : {};
  const page = options.page && options.page > 0 ? options.page : 1;
  const limit = options.limit && options.limit > 0 ? options.limit : 10;

  try {
    const [documents, total, totalAll, pending, approved, rejected] = await Promise.all([
      applications.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      applications.countDocuments(filter),
      applications.countDocuments({}),
      applications.countDocuments({ status: "pending" }),
      applications.countDocuments({ status: "approved" }),
      applications.countDocuments({ status: "rejected" }),
    ]);

    const normalized = documents
      .map((document) => normalizeApplication(sanitizeRecord(document as Record<string, unknown>)))
      .filter((application): application is AdminApplication => application !== null);

    return {
      applications: normalized,
      total,
      counts: { total: totalAll, pending, approved, rejected },
      error: null,
    };
  } catch {
    return { applications: [], total: 0, counts: null, error: "Unable to load seller applications right now." };
  }
}

export async function getAdminApplications(options: AdminApplicationsQuery = {}): Promise<AdminApplicationsResult> {
  const query: Record<string, string> = {};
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
    const response = await fetchAdminApi("/api/v1/admin/seller-applications", query);
    if (response.ok) {
      const payload: unknown = await response.json();
      const list = Array.isArray(payload)
        ? payload
        : isRecord(payload)
          ? Array.isArray(payload.applications)
            ? payload.applications
            : Array.isArray(payload.data)
              ? payload.data
              : Array.isArray(payload.items)
                ? payload.items
                : []
          : [];
      const normalized = list.map(normalizeApplication).filter((application): application is AdminApplication => application !== null);
      const container = isRecord(payload) ? payload : null;
      return {
        applications: normalized,
        total: container && typeof container.total === "number" ? container.total : normalized.length,
        counts: null,
        error: null,
      };
    }
  } catch {
    // Admin applications endpoint unavailable: fall back to a direct read-only query.
  }

  return getApplicationsFromDatabase(options);
}
