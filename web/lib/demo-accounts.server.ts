import { hashPassword } from "better-auth/crypto";

import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db/mongodb";

export type DemoRole = "admin" | "seller";

type DemoAccount = {
  email: string;
  password: string;
  name: string;
  role: DemoRole;
  redirect: string;
};

// Demo-only accounts. Credentials live on the server so they are never bundled
// into the client; override them with env vars if needed.
const demoAccounts: Record<DemoRole, DemoAccount> = {
  admin: {
    email: process.env.DEMO_ADMIN_EMAIL ?? "demo.admin@example.com",
    password: process.env.DEMO_ADMIN_PASSWORD ?? "DemoAdmin123!",
    name: "Demo Admin",
    role: "admin",
    redirect: "/dashboard/admin",
  },
  seller: {
    email: process.env.DEMO_SELLER_EMAIL ?? "demo.seller@example.com",
    password: process.env.DEMO_SELLER_PASSWORD ?? "DemoSeller123!",
    name: "Demo Seller",
    role: "seller",
    redirect: "/dashboard/seller",
  },
};

export const isDemoRole = (value: unknown): value is DemoRole =>
  value === "admin" || value === "seller";

export const getDemoAccount = (role: DemoRole): DemoAccount => demoAccounts[role];

/**
 * Creates the demo account on first use if it does not exist, then resets its
 * role and password so the demo buttons always work, even after profile edits.
 */
export async function ensureDemoAccount(role: DemoRole): Promise<void> {
  const account = demoAccounts[role];
  const auth = await getAuth();
  const db = await getDb();

  let user = await db.collection("users").findOne({ email: account.email });

  if (!user) {
    try {
      await auth.api.signUpEmail({
        body: {
          email: account.email,
          password: account.password,
          name: account.name,
        },
      });
    } catch {
      // A concurrent demo click may have created it first.
    }

    user = await db.collection("users").findOne({ email: account.email });
    if (!user) {
      throw new Error(`Unable to create the demo ${role} account.`);
    }
  }

  await db.collection("users").updateOne(
    { _id: user._id },
    { $set: { role: account.role, updatedAt: new Date() } }
  );

  const passwordHash = await hashPassword(account.password);

  await db.collection("account").updateOne(
    { userId: user._id, providerId: "credential" },
    {
      $set: { password: passwordHash, updatedAt: new Date() },
      $setOnInsert: {
        userId: user._id,
        accountId: user._id.toString(),
        providerId: "credential",
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );
}
