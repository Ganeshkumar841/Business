import { prisma } from "@/lib/db";
import { StorefrontClient, type StorefrontProduct } from "@/components/storefront/StorefrontClient";

const FALLBACK_PRODUCTS: StorefrontProduct[] = [
  { id: "prod_coc", name: "Coconut Oil", slug: "coconut-oil", category: "OILS", shortDescription: "Wood-pressed from sun-dried coastal copra.", imagePath: "/brand/logo.jpg", featureOnHome: true, variants: [{ id: "v_coc_500", label: "500 ml", pricePaise: 32000, stock: 24, manuallySoldOut: false }, { id: "v_coc_1l", label: "1 L", pricePaise: 62000, stock: 18, manuallySoldOut: false }] },
  { id: "prod_gnt", name: "Groundnut Oil", slug: "groundnut-oil", category: "OILS", shortDescription: "Wood-pressed from sorted Andhra groundnuts.", imagePath: "/brand/logo.jpg", featureOnHome: true, variants: [{ id: "v_gnt_500", label: "500 ml", pricePaise: 24000, stock: 30, manuallySoldOut: false }, { id: "v_gnt_1l", label: "1 L", pricePaise: 46000, stock: 22, manuallySoldOut: false }] },
  { id: "prod_wso", name: "White Sesame Oil", slug: "white-sesame-oil", category: "OILS", shortDescription: "Wood-pressed from cleaned white sesame seeds.", imagePath: "/brand/logo.jpg", featureOnHome: false, variants: [{ id: "v_wso_500", label: "500 ml", pricePaise: 29000, stock: 16, manuallySoldOut: false }, { id: "v_wso_1l", label: "1 L", pricePaise: 56000, stock: 12, manuallySoldOut: false }] },
  { id: "prod_bso", name: "Black Sesame Oil", slug: "black-sesame-oil", category: "OILS", shortDescription: "Wood-pressed from whole black sesame seeds.", imagePath: "/brand/logo.jpg", featureOnHome: true, variants: [{ id: "v_bso_500", label: "500 ml", pricePaise: 31000, stock: 20, manuallySoldOut: false }, { id: "v_bso_1l", label: "1 L", pricePaise: 59000, stock: 14, manuallySoldOut: false }] },
  { id: "prod_tlg", name: "Thelagapindi Powder", slug: "thelagapindi-powder", category: "PANTRY", shortDescription: "Traditional sesame meal by-product.", imagePath: "/brand/logo.jpg", featureOnHome: true, variants: [{ id: "v_tlg_250", label: "250 g", pricePaise: 9500, stock: 28, manuallySoldOut: false }, { id: "v_tlg_500", label: "500 g", pricePaise: 18000, stock: 19, manuallySoldOut: false }] },
  { id: "prod_avk", name: "Avakay", slug: "avakay", category: "SPICES_AVAKAY", shortDescription: "Homestyle Andhra raw mango pickle.", imagePath: "/brand/logo.jpg", featureOnHome: true, variants: [{ id: "v_avk_250", label: "250 g", pricePaise: 19500, stock: 18, manuallySoldOut: false }, { id: "v_avk_500", label: "500 g", pricePaise: 37500, stock: 12, manuallySoldOut: false }] }
];

export default async function HomePage() {
  let products: StorefrontProduct[] = FALLBACK_PRODUCTS;
  let announcementText = "Free shipping on orders ₹999 and above · Code SATISH10 for 10% off.";
  let freeShippingThresholdPaise = 99900;
  let shippingOrigin = "East Godavari District, Andhra Pradesh";
  let fssaiNumber: string | null = null;
  let deliveryOptions = [
    { id: "std", name: "Standard Delivery", feePaise: 4900, isPickup: false },
    { id: "pkp", name: "Pickup from East Godavari", feePaise: 0, isPickup: true }
  ];
  let coupons = [
    { code: "SATISH10", discountType: "PERCENT" as const, discountValue: 10, minOrderPaise: 50000, maxDiscountPaise: 30000, maxUses: 500, usedCount: 0, active: true }
  ];

  try {
    const [dbProducts, settings, dbOptions, dbCoupons] = await Promise.all([
      prisma.product.findMany({ where: { archived: false }, include: { variants: { where: { active: true }, orderBy: { sortOrder: "asc" } } } }),
      prisma.siteSetting.findUnique({ where: { id: "singleton" } }),
      prisma.deliveryOption.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
      prisma.coupon.findMany({ where: { active: true } })
    ]);
    if (dbProducts.length > 0) products = dbProducts;
    if (settings) {
      announcementText = settings.announcementText;
      freeShippingThresholdPaise = settings.freeShippingThresholdPaise;
      shippingOrigin = settings.shippingOrigin;
      fssaiNumber = settings.fssaiNumber;
    }
    if (dbOptions.length > 0) {
      deliveryOptions = dbOptions.map((o) => ({ id: o.id, name: o.name, feePaise: o.feePaise, isPickup: o.feePaise === 0 && o.name.toLowerCase().includes("pickup") }));
    }
    if (dbCoupons.length > 0) {
      coupons = dbCoupons.map((c) => ({
        code: c.code, discountType: c.discountType, discountValue: c.discountValue,
        minOrderPaise: c.minOrderPaise, maxDiscountPaise: c.maxDiscountPaise,
        maxUses: c.maxUses, usedCount: c.usedCount, active: c.active
      }));
    }
  } catch {
    // Graceful fallback while DATABASE_URL is still being configured locally
  }

  return (
    <StorefrontClient
      products={products}
      announcementText={announcementText}
      freeShippingThresholdPaise={freeShippingThresholdPaise}
      shippingOrigin={shippingOrigin}
      fssaiNumber={fssaiNumber}
      deliveryOptions={deliveryOptions}
      coupons={coupons}
    />
  );
}
