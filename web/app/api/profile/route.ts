import { NextResponse } from "next/server";

import { getAuth } from "@/lib/auth";
import { getServerSession } from "@/lib/auth-session";

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Sign in to update your profile." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const bio = typeof body?.bio === "string" ? body.bio.trim() : "";

  if (!name || name.length > 120) {
    return NextResponse.json({ message: "Name is required and must be 120 characters or fewer." }, { status: 400 });
  }
  if (phone.length > 40 || bio.length > 500) {
    return NextResponse.json({ message: "Phone must be 40 characters or fewer and bio 500 characters or fewer." }, { status: 400 });
  }

  const auth = await getAuth();
  await auth.api.updateUser({
    headers: request.headers,
    body: { name, phone, bio },
  });

  return NextResponse.json({ message: "Profile updated successfully." });
}
