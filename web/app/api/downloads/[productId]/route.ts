import { Readable } from "node:stream";
import { GridFSBucket } from "mongodb";
import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/api-auth";
import { getDb } from "@/lib/db/mongodb";
import { getDownloadTarget } from "@/lib/downloads";

export const runtime = "nodejs";

/** Safe ASCII filename for the Content-Disposition header. */
function headerFileName(name: string): string {
  return name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\\r\n]/g, "");
}

export async function GET(_request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const auth = await requireApiUser(["buyer", "admin"]);
  if (!auth.ok) {
    return auth.response;
  }

  const { productId } = await params;
  const target = await getDownloadTarget({ id: auth.user.id, email: auth.user.email }, decodeURIComponent(productId));
  if (!target) {
    return NextResponse.json({ message: "You don't own this product, or it has no downloadable file." }, { status: 403 });
  }

  try {
    const db = await getDb();
    const bucket = new GridFSBucket(db, { bucketName: "privateProductFiles" });
    const file = await bucket.find({ _id: target.fileId }).next();
    if (!file) {
      return NextResponse.json({ message: "This file is no longer available." }, { status: 404 });
    }

    const stream = bucket.openDownloadStream(target.fileId);
    const rawContentType = (file as unknown as { contentType?: unknown }).contentType;
    const contentType = typeof rawContentType === "string" ? rawContentType : "application/octet-stream";
    return new Response(Readable.toWeb(stream) as unknown as ReadableStream, {
      headers: {
        "content-type": contentType,
        "content-disposition": `attachment; filename="${headerFileName(target.fileName)}"`,
        "content-length": String(file.length),
        "cache-control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ message: "Couldn't prepare your download. Please try again." }, { status: 500 });
  }
}
