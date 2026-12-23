import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { deleteProductReview, submitProductReview } from "@/lib/products/reviews";
import { reviewSubmissionSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return NextResponse.json({ message: "Sign in to rate this product." }, { status: 401 });
  }

  const { id } = await context.params;
  const parsed = reviewSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Choose a rating from 1 to 5 stars." }, { status: 400 });
  }

  const result = await submitProductReview({
    productId: id,
    userId: user.id,
    userName: user.name || user.email || "DoomMart buyer",
    userEmail: user.email,
    userImage: user.image ?? null,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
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
