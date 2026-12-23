import "server-only";

import { ObjectId, type Document, type Filter } from "mongodb";

import { getDb } from "@/lib/db/mongodb";
import type { Product } from "@/lib/home/types";

export interface CreatorProfile {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
  products: Product[];
}

const APPROVED = { $or: [{ status: "approved" }, { status: { $exists: false } }, { status: null }] };

/** Public seller profile with their approved listings. */
export async function getCreator(id: string): Promise<CreatorProfile | null> {
  if (!id.trim()) {
    return null;
  }

  try {
    const db = await getDb();
    const filter = (
      /^[a-f\d]{24}$/i.test(id)
        ? { $or: [{ _id: new ObjectId(id) }, { _id: id }] }
        : { _id: id }
    ) as unknown as Filter<Document>;

    const user = await db
      .collection("users")
      .findOne(filter, { projection: { name: 1, image: 1, bio: 1 } });
    if (!user) {
      return null;
    }

    const creatorId = String(user._id);
    const products = await db
      .collection("products")
      .find(
        {
          $and: [
            { $or: [{ "seller._id": creatorId }, { "seller._id": user._id }, { seller: creatorId }] },
            APPROVED,
          ],
        }
      )
      .limit(24)
      .toArray();

    return {
      id: creatorId,
      name: typeof user.name === "string" && user.name.trim() ? user.name.trim() : "DoomMart creator",
      image: typeof user.image === "string" && user.image ? user.image : null,
      bio: typeof user.bio === "string" && user.bio.trim() ? user.bio.trim() : null,
      products: products.map((product) => ({ ...product, _id: String(product._id) }) as unknown as Product),
    };
  } catch {
    return null;
  }
}
