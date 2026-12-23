import "server-only";

import { getDb } from "@/lib/db/mongodb";

import { buyerPaymentFilter, classifyPaymentStatus, toDate, toNumber } from "./payment-records";

export interface MonthlySpendPoint {
  month: string;
  amount: number;
}

export interface BuyerOverviewData {
  totalPurchases: number;
  totalSpent: number;
  downloadableAssets: number;
  totalReviews: number;
  monthlySpend: MonthlySpendPoint[];
  error: string | null;
}

/** How many months the purchase history chart covers. */
const MONTHS_BACK = 6;

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function lastMonths(count: number): string[] {
  const now = new Date();
  const keys: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    keys.push(monthKey(date));
  }
  return keys;
}

export async function getBuyerOverview(buyer: { id: string; email?: string | null }): Promise<BuyerOverviewData> {
  const months = lastMonths(MONTHS_BACK);
  const empty: BuyerOverviewData = {
    totalPurchases: 0,
    totalSpent: 0,
    downloadableAssets: 0,
    totalReviews: 0,
    monthlySpend: months.map((month) => ({ month, amount: 0 })),
    error: null,
  };

  try {
    const db = await getDb();
    const filter = buyerPaymentFilter({ id: buyer.id, email: buyer.email ?? null });

    const [paymentDocuments, totalReviews] = await Promise.all([
      db
        .collection("payments")
        .find(filter, {
          projection: {
            amount: 1,
            total: 1,
            productId: 1,
            productName: 1,
            status: 1,
            paidAt: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        })
        .sort({ createdAt: -1 })
        .limit(500)
        .toArray(),
      buyer.id ? db.collection("reviews").countDocuments({ userId: buyer.id }) : Promise.resolve(0),
    ]);

    const spendByMonth = new Map(months.map((month) => [month, 0]));
    const assets = new Set<string>();
    let totalPurchases = 0;
    let totalSpent = 0;

    for (const document of paymentDocuments) {
      const status = typeof document.status === "string" ? document.status : "";
      // Only completed payments count as purchases or spending. Legacy
      // records without a status are still counted.
      if (status && classifyPaymentStatus(status) !== "paid") {
        continue;
      }

      const amount = toNumber(document.amount) ?? toNumber(document.total) ?? 0;
      totalPurchases += 1;
      totalSpent += amount;

      const assetKey =
        document.productId != null
          ? String(document.productId)
          : typeof document.productName === "string" && document.productName
            ? document.productName
            : null;
      if (assetKey) {
        assets.add(assetKey);
      }

      const date =
        toDate(document.paidAt) ?? toDate(document.createdAt) ?? toDate(document.updatedAt) ?? null;
      if (date) {
        const key = monthKey(date);
        if (spendByMonth.has(key)) {
          spendByMonth.set(key, (spendByMonth.get(key) ?? 0) + amount);
        }
      }
    }

    return {
      totalPurchases,
      totalSpent: roundMoney(totalSpent),
      downloadableAssets: assets.size,
      totalReviews,
      monthlySpend: months.map((month) => ({ month, amount: roundMoney(spendByMonth.get(month) ?? 0) })),
      error: null,
    };
  } catch {
    return { ...empty, error: "Unable to load your buyer overview right now. Check the database connection." };
  }
}
