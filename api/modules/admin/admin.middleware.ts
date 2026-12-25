import { verifyAdmin } from "../../src/middleware/auth.ts";

/**
 * Admin endpoints are protected by a verified Better Auth JWT/session token.
 * Identity and role come from the verified token, never from client headers.
 */
export const requireAdmin = verifyAdmin;
