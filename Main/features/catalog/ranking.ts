export type StoreCategory = "OILS" | "PANTRY" | "SPICES_AVAKAY";

export interface RankableProduct {
  id: string;
  name: string;
  category: StoreCategory;
  featureOnHome: boolean;
  archived?: boolean;
  variants: Array<{ id: string; stock: number; active?: boolean; manuallySoldOut?: boolean }>;
}

export interface SalesRecord {
  productId: string;
  quantity: number;
  createdAtMs: number;
}

export function isProductSoldOut(p: RankableProduct): boolean {
  const activeVariants = p.variants.filter((v) => v.active !== false);
  return activeVariants.length === 0 || activeVariants.every((v) => v.manuallySoldOut || v.stock <= 0);
}

/**
 * Ranks Best Sellers by units sold in last 30 days, with manual featureOnHome override.
 * Hides the row (returns []) if fewer than 4 in-stock products qualify.
 */
export function rankBestSellers<T extends RankableProduct>(
  products: T[],
  sales: SalesRecord[],
  nowMs: number = Date.now()
): T[] {
  const thirtyDaysAgo = nowMs - 30 * 24 * 60 * 60 * 1000;
  const unitsByProduct = new Map<string, number>();

  for (const s of sales) {
    if (s.createdAtMs >= thirtyDaysAgo && s.createdAtMs <= nowMs) {
      unitsByProduct.set(s.productId, (unitsByProduct.get(s.productId) ?? 0) + s.quantity);
    }
  }

  const eligible = products
    .filter((p) => !p.archived && !isProductSoldOut(p))
    .filter((p) => p.featureOnHome || (unitsByProduct.get(p.id) ?? 0) > 0)
    .sort((a, b) => {
      if (a.featureOnHome !== b.featureOnHome) return a.featureOnHome ? -1 : 1;
      return (unitsByProduct.get(b.id) ?? 0) - (unitsByProduct.get(a.id) ?? 0);
    });

  return eligible.length >= 4 ? eligible.slice(0, 6) : [];
}

/** Moves sold-out products to the end of their section. */
export function sortSoldOutLast<T extends RankableProduct>(products: T[]): T[] {
  return [...products].sort((a, b) => Number(isProductSoldOut(a)) - Number(isProductSoldOut(b)));
}

/** Dynamic catalog counts (never hardcoded). */
export function computeCategoryCounts(products: RankableProduct[]) {
  const visible = products.filter((p) => !p.archived);
  return {
    ALL: visible.length,
    OILS: visible.filter((p) => p.category === "OILS").length,
    PANTRY: visible.filter((p) => p.category === "PANTRY").length,
    SPICES_AVAKAY: visible.filter((p) => p.category === "SPICES_AVAKAY").length
  };
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

/** Typo-tolerant product name search (matches substring or Levenshtein distance <= 2 on words). */
export function fuzzySearchProducts<T extends { name: string }>(products: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  const qTokens = q.split(/\s+/);
  return products.filter((p) => {
    const name = p.name.toLowerCase();
    if (name.includes(q)) return true;
    const words = name.split(/[^a-z0-9]+/).filter(Boolean);
    return qTokens.every((qt) =>
      words.some((w) => w.includes(qt) || (qt.length >= 4 && levenshtein(qt, w) <= (qt.length >= 6 ? 2 : 1)))
    );
  });
}
