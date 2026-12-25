import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { collection as db } from "../config/database/db.ts";

export type AppRole = "buyer" | "seller" | "admin";

export interface AuthUser {
  id: string;
  name: string | null;
  email: string | null;
  role: AppRole;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthUser;
    }
  }
}

interface TokenClaims {
  sub?: string;
  id?: string;
  email?: string | null;
  name?: string | null;
  role?: AppRole;
}

const ROLE_VALUES: AppRole[] = ["buyer", "seller", "admin"];

function getAuthSecret(): string {
  const secret = process.env.AUTH_JWT_SECRET || process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_JWT_SECRET (or BETTER_AUTH_SECRET) is not configured.");
  }
  return secret;
}

function normalizeRole(value: unknown): AppRole {
  return typeof value === "string" && (ROLE_VALUES as string[]).includes(value)
    ? (value as AppRole)
    : "buyer";
}

function getBearerToken(req: Request): string | null {
  const header = req.header("authorization") || req.header("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

async function resolveSessionUser(token: string): Promise<AuthUser | null> {
  // Better Auth stores sessions in the "session" collection (token field) and users in "user".
  const session = await db.collection("session").findOne({ token });
  if (!session) return null;

  const expiresAt = session.expiresAt instanceof Date ? session.expiresAt : new Date(String(session.expiresAt));
  if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) return null;

  const userId = typeof session.userId === "string" ? session.userId : String(session.userId ?? "");
  if (!userId) return null;

  const userFilter = ObjectId.isValid(userId) ? { _id: new ObjectId(userId) } : { _id: userId };
  // Better Auth collection name follows the configured modelName ("users" in this project).
  const user = await db.collection("users").findOne(userFilter as any, {
    projection: { name: 1, email: 1, role: 1, banned: 1, blocked: 1, status: 1 },
  });
  if (!user) return null;
  if (user.banned === true || user.blocked === true || user.status === "blocked" || user.status === "banned") {
    return null;
  }

  return {
    id: String(user._id),
    name: typeof user.name === "string" ? user.name : null,
    email: typeof user.email === "string" ? user.email : null,
    role: normalizeRole(user.role),
  };
}

function verifyJwtUser(token: string): AuthUser | null {
  try {
    const claims = jwt.verify(token, getAuthSecret(), { algorithms: ["HS256"] }) as TokenClaims;
    const id = typeof claims.sub === "string" ? claims.sub : typeof claims.id === "string" ? claims.id : "";
    if (!id) return null;
    return {
      id,
      name: typeof claims.name === "string" ? claims.name : null,
      email: typeof claims.email === "string" ? claims.email : null,
      role: normalizeRole(claims.role),
    };
  } catch {
    return null;
  }
}

/**
 * Verifies an API request using a Bearer token.
 * Accepts (1) a JWT signed with AUTH_JWT_SECRET/BETTER_AUTH_SECRET or
 * (2) a Better Auth session token stored in MongoDB.
 * Identity/role are derived from the verified token/session only.
 */
export async function verifyToken(req: Request, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ message: "Authentication required. Provide a Bearer token." });
    return;
  }

  // Prefer stateless JWT verification; fall back to Better Auth session lookup.
  const jwtUser = verifyJwtUser(token);
  if (jwtUser) {
    req.auth = jwtUser;
    next();
    return;
  }

  try {
    const sessionUser = await resolveSessionUser(token);
    if (!sessionUser) {
      res.status(401).json({ message: "Invalid or expired token." });
      return;
    }
    req.auth = sessionUser;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token." });
  }
}

export function verifyRole(...roles: AppRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }
    if (!roles.includes(req.auth.role)) {
      res.status(403).json({ message: "You do not have permission to perform this action." });
      return;
    }
    next();
  };
}

export const verifyAdmin = [verifyToken, verifyRole("admin")];
export const verifySeller = [verifyToken, verifyRole("seller")];
export const verifyBuyer = [verifyToken, verifyRole("buyer")];

/** Ensures an authenticated user can only act on their own resource (admins may bypass). */
export function verifyOwnership(getOwnerId: (req: Request) => string | undefined | null) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }
    const ownerId = getOwnerId(req);
    if (!ownerId) {
      res.status(400).json({ message: "Resource owner could not be determined." });
      return;
    }
    if (req.auth.role !== "admin" && req.auth.id !== ownerId) {
      res.status(403).json({ message: "You do not have access to this resource." });
      return;
    }
    next();
  };
}
