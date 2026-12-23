import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { deleteProductReview, submitProductReview } from "@/lib/products/reviews";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return NextResponse.json({ message: "Sign in to rate this product." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const rawRating = body?.rating;
  const rating = typeof rawRating === "number" ? rawRating : Number(rawRating);
  const comment = typeof body?.comment === "string" ? body.comment : "";

  const result = await submitProductReview({
    productId: id,
    userId: user.id,
    userName: user.name || user.email || "DoomMart buyer",
    userEmail: user.email,
    userImage: user.image ?? null,
    rating,
    comment,
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({
    message: result.message,
    average: result.average,
    count: result.count,
    distribution: result.distribution,
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return NextResponse.json({ message: "Sign in to manage your review." }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await deleteProductReview({ productId: id, userId: user.id });
  return NextResponse.json({ message: result.message }, { status: result.status });
}
