export const APP_ROLES = ["buyer", "seller", "admin"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && (APP_ROLES as readonly string[]).includes(value);
}

export function getUserRole(user: unknown): AppRole {
  if (
    user &&
    typeof user === "object" &&
    "role" in user &&
    isAppRole((user as { role?: unknown }).role)
  ) {
    return (user as { role: AppRole }).role;
  }
  return "buyer";
}

export function hasRole(user: unknown, roles: readonly AppRole[]) {
  return roles.includes(getUserRole(user));
}
