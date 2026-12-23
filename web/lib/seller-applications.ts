import "server-only";

import { ObjectId } from "mongodb";

import { updateAdminUserRole } from "@/lib/admin/users";
import { getDb } from "@/lib/db/mongodb";

export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export interface SellerApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  storeName: string;
  storeDescription: string;
  status: SellerApplicationStatus;
  rejectionReason: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SellerApplicationResult {
  ok: boolean;
  status: number;
  message: string;
  application?: SellerApplication | null;
}

const COLLECTION = "sellerapplications";
const MIN_STORE_NAME = 2;
const MAX_STORE_NAME = 80;
const MIN_DESCRIPTION = 10;
const MAX_DESCRIPTION = 1000;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toStatus(value: unknown): SellerApplicationStatus {
  return value === "approved" || value === "rejected" ? value : "pending";
}

function toIso(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

export function normalizeSellerApplication(value: Record<string, unknown>): SellerApplication | null {
  const id = value._id != null ? String(value._id) : "";
  if (!id) {
    return null;
  }
  return {
    id,
    userId: text(value.userId),
    userName: text(value.userName) || "DoomMart buyer",
    userEmail: text(value.userEmail),
    storeName: text(value.storeName),
    storeDescription: text(value.storeDescription),
    status: toStatus(value.status),
    rejectionReason: text(value.rejectionReason) || null,
    createdAt: toIso(value.createdAt),
    updatedAt: toIso(value.updatedAt),
  };
}

/** Latest seller request of one buyer (pending, approved or rejected). */
export async function getSellerApplicationForUser(userId: string): Promise<SellerApplication | null> {
  if (!userId) {
    return null;
  }
  try {
    const db = await getDb();
    const document = await db.collection(COLLECTION).findOne({ userId }, { sort: { createdAt: -1 } });
    return document ? normalizeSellerApplication(document as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** A buyer sends a request to the admin to become a seller. */
export async function submitSellerApplication(input: {
  userId: string;
  userName: string;
  userEmail: string;
  storeName: string;
  storeDescription: string;
}): Promise<SellerApplicationResult> {
  if (!input.userId) {
    return { ok: false, status: 401, message: "Sign in to send a seller request." };
  }

  const storeName = input.storeName.trim();
  const storeDescription = input.storeDescription.trim();
  if (storeName.length < MIN_STORE_NAME || storeName.length > MAX_STORE_NAME) {
    return {
      ok: false,
      status: 400,
      message: `Store name must be between ${MIN_STORE_NAME} and ${MAX_STORE_NAME} characters.`,
    };
  }
  if (storeDescription.length < MIN_DESCRIPTION || storeDescription.length > MAX_DESCRIPTION) {
    return {
      ok: false,
      status: 400,
      message: `Tell the admin a bit more - the description must be between ${MIN_DESCRIPTION} and ${MAX_DESCRIPTION} characters.`,
    };
  }

  try {
    const db = await getDb();
    const applications = db.collection(COLLECTION);

    const existing = await applications.findOne({
      userId: input.userId,
      status: { $in: ["pending", "approved"] },
    });
    if (existing) {
      return {
        ok: false,
        status: 409,
        message:
          existing.status === "approved"
            ? "Your seller request was already approved."
            : "You already have a pending seller request.",
        application: normalizeSellerApplication(existing as Record<string, unknown>),
      };
    }

    const now = new Date();
    const document = {
      userId: input.userId,
      userName: input.userName,
      userEmail: input.userEmail,
      storeName,
      storeDescription,
      status: "pending",
      rejectionReason: null,
      reviewedBy: null,
      reviewedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    const result = await applications.insertOne(document);

    return {
      ok: true,
      status: 201,
      message: "Your seller request has been sent to the admin.",
      application: normalizeSellerApplication({ ...document, _id: result.insertedId } as Record<string, unknown>),
    };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Unable to send your seller request right now. Please try again.",
    };
  }
}

/**
 * Admin decision on a request. Approving promotes the buyer to `seller` in the
 * shared users collection, which is what both the web app and the API read.
 */
export async function reviewSellerApplication(input: {
  applicationId: string;
  action: "approve" | "reject";
  reason?: string;
  adminId?: string;
  adminName?: string;
}): Promise<SellerApplicationResult> {
  if (!ObjectId.isValid(input.applicationId)) {
    return { ok: false, status: 400, message: "Invalid application id." };
  }

  const reason = (input.reason ?? "").trim().slice(0, 500);
  if (input.action === "reject" && !reason) {
    return { ok: false, status: 400, message: "A rejection reason is required." };
  }

  try {
    const db = await getDb();
    const applications = db.collection(COLLECTION);
    const _id = new ObjectId(input.applicationId);

    const application = await applications.findOne({ _id });
    if (!application) {
      return { ok: false, status: 404, message: "Seller request not found." };
    }
    if (application.status !== "pending") {
      return { ok: false, status: 409, message: "This seller request was already reviewed." };
    }

    const userId = String(application.userId ?? "");
    const now = new Date();
    const status: SellerApplicationStatus = input.action === "approve" ? "approved" : "rejected";

    await applications.updateOne(
      { _id },
      {
        $set: {
          status,
          rejectionReason: status === "rejected" ? reason : null,
          reviewedBy: { id: input.adminId ?? null, name: input.adminName ?? null },
          reviewedAt: now,
          updatedAt: now,
        },
      }
    );

    if (status === "approved") {
      const roleResult = await updateAdminUserRole(userId, "seller");
      if (!roleResult.ok) {
        // Keep the request reviewable when the role change fails.
        await applications.updateOne(
          { _id },
          { $set: { status: "pending", reviewedBy: null, reviewedAt: null, updatedAt: new Date() } }
        );
        return { ok: false, status: roleResult.status, message: roleResult.message };
      }
      return {
        ok: true,
        status: 200,
        message: "Request approved. The buyer is now a seller.",
      };
    }

    return { ok: true, status: 200, message: "Request denied." };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Unable to review this seller request right now. Please try again.",
    };
  }
}
