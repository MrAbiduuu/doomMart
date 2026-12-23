import "server-only";

import { getAdminDb } from "./mongo";

export interface AdminAuditInput {
  actorId: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  reason?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Records an admin action in the operational `auditLogs` collection.
 * Best-effort: auditing never breaks the action itself.
 */
export async function logAdminAction(input: AdminAuditInput): Promise<void> {
  try {
    const db = await getAdminDb();
    if (!db) {
      return;
    }
    await db.collection("auditLogs").insertOne({
      actorId: input.actorId,
      actorName: input.actorName,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      reason: input.reason ?? null,
      metadata: input.metadata ?? null,
      createdAt: new Date(),
    });
  } catch {
    // Auditing is best-effort.
  }
}
