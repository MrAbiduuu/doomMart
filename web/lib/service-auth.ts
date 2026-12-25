import "server-only";

import jwt from "jsonwebtoken";
import type { ApiUser } from "@/lib/api-auth";

function getAuthSecret(): string {
  const secret = process.env.AUTH_JWT_SECRET || process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_JWT_SECRET (or BETTER_AUTH_SECRET) is not configured.");
  }
  return secret;
}

/**
 * Mints a short-lived JWT for server-to-server calls to the Express API.
 * The API verifies the signature and derives identity/role from the claims,
 * so client-supplied identity headers are never trusted.
 */
export function signServiceToken(user: Pick<ApiUser, "id" | "name" | "email" | "role">): string {
  return jwt.sign(
    {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    getAuthSecret(),
    { algorithm: "HS256", expiresIn: "5m", issuer: "doommart-web" }
  );
}
