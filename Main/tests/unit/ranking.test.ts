import { describe, expect, it } from "vitest";
import { computeCategoryCounts, fuzzySearchProducts, rankBestSellers, sortSoldOutLast, type RankableProduct } from "../../features/catalog/ranking";

const sampleProducts: RankableProduct[] = [
  { id: "p1", name: "Coconut Oil", category: "OILS", featureOnHome: true, variants: [{ id: "v1", stock: 10 }] },
  { id: "p2", name: "Groundnut Oil", category: "OILS", featureOnHome: false, variants: [{ id: "v2", stock: 0 }] },
  { id: "p3", name: "White Sesame Oil", category: "OILS", featureOnHome: false, variants: [{ id: "v3", stock: 5 }] },
  { id: "p4", name: "Thelagapindi Powder", category: "PANTRY", featureOnHome: false, variants: [{ id: "v4", stock: 8 }] },
  { id: "p5", name: "Avakay", category: "SPICES_AVAKAY", featureOnHome: false, variants: [{ id: "v5", stock: 12 }] }
];

describe("catalog ranking, sold-out ordering, and fuzzy search", () => {
  it("hides Best Sellers when fewer than 4 in-stock products qualify, and shows when >= 4 qualify", () => {
    const now = Date.now();
    expect(rankBestSellers(sampleProducts, [{ productId: "p3", quantity: 5, createdAtMs: now }], now)).toEqual([]);

    const ranked = rankBestSellers(
      sampleProducts,
      [
        { productId: "p3", quantity: 12, createdAtMs: now - 1000 },
        { productId: "p4", quantity: 20, createdAtMs: now - 1000 },
        { productId: "p5", quantity: 4, createdAtMs: now - 1000 }
      ],
      now
    );
    expect(ranked.map((p) => p.id)).toEqual(["p1", "p4", "p3", "p5"]);
  });

  it("moves sold-out items to the end and computes exact category counts", () => {
    const sorted = sortSoldOutLast(sampleProducts);
    expect(sorted[sorted.length - 1].id).toBe("p2");
    expect(computeCategoryCounts(sampleProducts)).toEqual({ ALL: 5, OILS: 3, PANTRY: 1, SPICES_AVAKAY: 1 });
  });

  it("matches minor typos in product search", () => {
    expect(fuzzySearchProducts(sampleProducts, "thelagpindi").map((p) => p.id)).toEqual(["p4"]);
    expect(fuzzySearchProducts(sampleProducts, "cocnut").map((p) => p.id)).toEqual(["p1"]);
  });
});
