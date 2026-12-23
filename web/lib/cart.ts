import "server-only";

import { ObjectId } from "mongodb";

import { getDb } from "@/lib/db/mongodb";

export interface CartItem {
  productId: string;
  name: string;
  price: number | null;
  image: string | null;
  category: string | null;
  sellerName: string | null;
  available: boolean;
  addedAt: string | null;
}

export interface CartData {
  items: CartItem[];
  count: number;
  subtotal: number;
  error: string | null;
}

export interface CartMutationResult {
  ok: boolean;
  status: number;
  message: string;
  cart?: CartData;
}

/** Shape of the cart fields stored on a user document. */
interface CartUserDocument {
  _id?: unknown;
  cart?: Array<{ productId?: string; addedAt?: unknown }>;
}

/*
 * The cart lives on the user document (`users.cart`) instead of a new
 * business collection, keeping the project's collection set unchanged.
 * Only `productId` + `addedAt` are stored - names and prices are always
 * re-resolved from the products collection so the client can't tamper them.
 */

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Matches a user document whether ids are stored as ObjectIds or strings. */
function userFilter(buyerId: string): Record<string, unknown> {
  if (/^[a-f\d]{24}$/i.test(buyerId)) {
    return { $or: [{ _id: new ObjectId(buyerId) }, { _id: buyerId }] };
  }
  return { _id: buyerId };
}

function toIso(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

function readEntries(cart: unknown): Array<{ productId: string; addedAt: unknown }> {
  if (!Array.isArray(cart)) {
    return [];
  }
  const seen = new Set<string>();
  const entries: Array<{ productId: string; addedAt: unknown }> = [];
  for (const entry of cart) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const record = entry as Record<string, unknown>;
    const productId = typeof record.productId === "string" ? record.productId.trim() : "";
    if (!productId || seen.has(productId)) {
      continue;
    }
    seen.add(productId);
    entries.push({ productId, addedAt: record.addedAt });
  }
  return entries;
}

function productImage(product: Record<string, unknown>): string | null {
  for (const key of ["imageURL", "thumbnail", "image"]) {
    if (typeof product[key] === "string" && product[key]) {
      return product[key] as string;
    }
  }
  return null;
}

function sellerNameOf(seller: unknown): string | null {
  if (typeof seller === "string" && seller.trim()) {
    return seller.trim();
  }
  if (seller && typeof seller === "object" && "name" in seller) {
    const name = (seller as { name?: unknown }).name;
    if (typeof name === "string" && name.trim()) {
      return name.trim();
    }
  }
  return null;
}

export async function getCart(buyerId: string): Promise<CartData> {
  const empty: CartData = { items: [], count: 0, subtotal: 0, error: null };
  if (!buyerId) {
    return empty;
  }

  try {
    const db = await getDb();
    const user = await db.collection<CartUserDocument>("users").findOne(userFilter(buyerId), { projection: { cart: 1 } });
    const entries = readEntries(user?.cart);
    if (entries.length === 0) {
      return empty;
    }

    const ids = entries.map((entry) => entry.productId);
    const objectIds = ids.filter((id) => /^[a-f\d]{24}$/i.test(id)).map((id) => new ObjectId(id));
    const products = await db
      .collection("products")
      .find({ $or: [{ _id: { $in: objectIds } }, { slug: { $in: ids } }] })
      .toArray();

    const productByKey = new Map<string, Record<string, unknown>>();
    for (const product of products) {
      const record = product as Record<string, unknown>;
      productByKey.set(String(record._id), record);
      if (typeof record.slug === "string") {
        productByKey.set(record.slug, record);
      }
    }

    const items: CartItem[] = entries.map((entry) => {
      const product = productByKey.get(entry.productId);
      const price = product && typeof product.price === "number" && Number.isFinite(product.price) ? product.price : null;
      const status = product && typeof product.status === "string" ? product.status : null;
      const available = Boolean(product) && (!status || status === "approved") && price !== null && price > 0;

      return {
        productId: entry.productId,
        name: product && typeof product.name === "string" ? product.name : "Unavailable product",
        price,
        image: product ? productImage(product) : null,
        category: product && typeof product.category === "string" ? product.category : null,
        sellerName: product ? sellerNameOf(product.seller) : null,
        available,
        addedAt: toIso(entry.addedAt),
      };
    });

    const subtotal = roundMoney(
      items.reduce((sum, item) => sum + (item.available && item.price !== null ? item.price : 0), 0)
    );

    return { items, count: items.length, subtotal, error: null };
  } catch {
    return { ...empty, error: "Unable to load your cart right now. Check the database connection." };
  }
}

async function findSellableProduct(
  db: Awaited<ReturnType<typeof getDb>>,
  productId: string
): Promise<{ product: Record<string, unknown> | null; error: { status: number; message: string } | null }> {
  const objectId = /^[a-f\d]{24}$/i.test(productId) ? new ObjectId(productId) : null;
  const product = await db
    .collection("products")
    .findOne(objectId ? { $or: [{ _id: objectId }, { slug: productId }] } : { slug: productId });

  if (!product) {
    return { product: null, error: { status: 404, message: "This product no longer exists." } };
  }
  const record = product as Record<string, unknown>;
  if (typeof record.status === "string" && record.status !== "approved") {
    return { product: null, error: { status: 409, message: "This product is not available right now." } };
  }
  if (typeof record.price !== "number" || !Number.isFinite(record.price) || record.price <= 0) {
    return { product: null, error: { status: 409, message: "This product has no valid price." } };
  }
  return { product: record, error: null };
}

export async function addToCart(buyerId: string, productId: string): Promise<CartMutationResult> {
  if (!buyerId) {
    return { ok: false, status: 401, message: "Sign in to use your cart." };
  }
  const requestedId = productId.trim();
  if (!requestedId) {
    return { ok: false, status: 400, message: "A product is required." };
  }

  try {
    const db = await getDb();
    const { product, error } = await findSellableProduct(db, requestedId);
    if (!product || error) {
      return { ok: false, status: error?.status ?? 404, message: error?.message ?? "This product is unavailable." };
    }

    const canonicalId = String(product._id);
    const result = await db.collection<CartUserDocument>("users").updateOne(
      { ...userFilter(buyerId), "cart.productId": { $ne: canonicalId } },
      { $push: { cart: { productId: canonicalId, addedAt: new Date() } } }
    );

    if (result.matchedCount === 0) {
      const user = await db.collection<CartUserDocument>("users").findOne(userFilter(buyerId), { projection: { _id: 1 } });
      if (!user) {
        return { ok: false, status: 404, message: "Your account couldn't be found. Sign in again." };
      }
      return { ok: true, status: 200, message: "This product is already in your cart.", cart: await getCart(buyerId) };
    }

    return { ok: true, status: 200, message: "Added to your cart.", cart: await getCart(buyerId) };
  } catch {
    return { ok: false, status: 500, message: "Couldn't update your cart right now. Please try again." };
  }
}

export async function removeFromCart(buyerId: string, productId: string): Promise<CartMutationResult> {
  if (!buyerId) {
    return { ok: false, status: 401, message: "Sign in to use your cart." };
  }

  try {
    const db = await getDb();
    const id = productId.trim();
    const user = await db.collection<CartUserDocument>("users").findOne(userFilter(buyerId), { projection: { cart: 1 } });
    if (!user) {
      return { ok: false, status: 404, message: "Your account couldn't be found. Sign in again." };
    }

    // The cart stores canonical product ids; also accept a slug from the URL.
    let targetId = id;
    const storedIds = readEntries(user.cart).map((entry) => entry.productId);
    if (!storedIds.includes(targetId) && !/^[a-f\d]{24}$/i.test(id)) {
      const product = await db.collection("products").findOne({ slug: id }, { projection: { _id: 1 } });
      if (product) {
        targetId = String(product._id);
      }
    }
    if (!storedIds.includes(targetId)) {
      return { ok: true, status: 200, message: "That item is not in your cart.", cart: await getCart(buyerId) };
    }

    await db.collection<CartUserDocument>("users").updateOne(userFilter(buyerId), { $pull: { cart: { productId: targetId } } });
    return { ok: true, status: 200, message: "Removed from your cart.", cart: await getCart(buyerId) };
  } catch {
    return { ok: false, status: 500, message: "Couldn't update your cart right now. Please try again." };
  }
}

export async function clearCart(buyerId: string): Promise<CartMutationResult> {
  if (!buyerId) {
    return { ok: false, status: 401, message: "Sign in to use your cart." };
  }

  try {
    const db = await getDb();
    await db.collection<CartUserDocument>("users").updateOne(userFilter(buyerId), { $set: { cart: [] } });
    return { ok: true, status: 200, message: "Cart cleared.", cart: await getCart(buyerId) };
  } catch {
    return { ok: false, status: 500, message: "Couldn't clear your cart right now. Please try again." };
  }
}

/** Drops purchased products from the cart after a verified payment. */
export async function removePurchasedFromCart(buyerId: string, productIds: string[]): Promise<void> {
  const ids = [...new Set(productIds.filter((id) => typeof id === "string" && id.trim()))];
  if (!buyerId || ids.length === 0) {
    return;
  }
  try {
    const db = await getDb();
    await db
      .collection<CartUserDocument>("users")
      .updateOne(userFilter(buyerId), { $pull: { cart: { productId: { $in: ids } } } });
  } catch {
    // Cart cleanup is best-effort; never fail a verified payment over it.
  }
}
