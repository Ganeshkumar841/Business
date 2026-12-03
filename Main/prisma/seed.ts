import { PrismaClient, Category, DiscountType, ShippingZoneCode } from "@prisma/client";

const prisma = new PrismaClient();

const PRODUCTS = [
  // OILS (4)
  { name: "Coconut Oil", teluguName: "కొబ్బరి నూనె", slug: "coconut-oil", category: Category.OILS, featureOnHome: true, shortDescription: "Wood-pressed from sun-dried coastal copra for daily cooking and care. Packed fresh in small batches.", variants: [{ sku: "SO-COC-500", label: "500 ml", pricePaise: 32000, stock: 24, sortOrder: 1 }, { sku: "SO-COC-1L", label: "1 L", pricePaise: 62000, stock: 18, sortOrder: 2 }, { sku: "SO-COC-5L", label: "5 L", pricePaise: 295000, stock: 6, sortOrder: 3 }] },
  { name: "Groundnut Oil", teluguName: "వేరుశెనగ నూనె", slug: "groundnut-oil", category: Category.OILS, featureOnHome: true, shortDescription: "Wood-pressed from sorted Andhra groundnuts with a clean nutty finish. Built for everyday frying and curries.", variants: [{ sku: "SO-GNT-500", label: "500 ml", pricePaise: 24000, stock: 30, sortOrder: 1 }, { sku: "SO-GNT-1L", label: "1 L", pricePaise: 46000, stock: 22, sortOrder: 2 }, { sku: "SO-GNT-5L", label: "5 L", pricePaise: 220000, stock: 8, sortOrder: 3 }] },
  { name: "White Sesame Oil", teluguName: "తెల్ల నువ్వుల నూనె", slug: "white-sesame-oil", category: Category.OILS, featureOnHome: false, shortDescription: "Wood-pressed from cleaned white sesame seeds for a light, smooth aroma. Suited for daily cooking and tempering.", variants: [{ sku: "SO-WSO-500", label: "500 ml", pricePaise: 29000, stock: 16, sortOrder: 1 }, { sku: "SO-WSO-1L", label: "1 L", pricePaise: 56000, stock: 12, sortOrder: 2 }, { sku: "SO-WSO-5L", label: "5 L", pricePaise: 268000, stock: 4, sortOrder: 3 }] },
  { name: "Black Sesame Oil", teluguName: "నల్ల నువ్వుల నూనె", slug: "black-sesame-oil", category: Category.OILS, featureOnHome: true, shortDescription: "Wood-pressed from whole black sesame seeds for traditional Andhra pickles and cooking. Deep, unmistakable aroma.", variants: [{ sku: "SO-BSO-500", label: "500 ml", pricePaise: 31000, stock: 20, sortOrder: 1 }, { sku: "SO-BSO-1L", label: "1 L", pricePaise: 59000, stock: 14, sortOrder: 2 }, { sku: "SO-BSO-5L", label: "5 L", pricePaise: 285000, stock: 0, sortOrder: 3 }] },
  // PANTRY (3)
  { name: "White Sesame Seeds", teluguName: "తెల్ల నువ్వులు", slug: "white-sesame-seeds", category: Category.PANTRY, featureOnHome: false, shortDescription: "Farm-cleaned, unpolished white sesame seeds for laddus, podis, and roasting. Packed dry in airtight pouches.", variants: [{ sku: "SO-WSS-250", label: "250 g", pricePaise: 11000, stock: 25, sortOrder: 1 }, { sku: "SO-WSS-500", label: "500 g", pricePaise: 21000, stock: 18, sortOrder: 2 }, { sku: "SO-WSS-1KG", label: "1 kg", pricePaise: 39500, stock: 10, sortOrder: 3 }] },
  { name: "Black Sesame Seeds", teluguName: "నల్ల నువ్వులు", slug: "black-sesame-seeds", category: Category.PANTRY, featureOnHome: false, shortDescription: "Whole unhulled black sesame seeds with full natural husk and mineral richness. Ready for karam podi and sweets.", variants: [{ sku: "SO-BSS-250", label: "250 g", pricePaise: 12500, stock: 22, sortOrder: 1 }, { sku: "SO-BSS-500", label: "500 g", pricePaise: 24000, stock: 15, sortOrder: 2 }, { sku: "SO-BSS-1KG", label: "1 kg", pricePaise: 46000, stock: 9, sortOrder: 3 }] },
  { name: "Thelagapindi Powder", teluguName: "తెలగపిండి", slug: "thelagapindi-powder", category: Category.PANTRY, featureOnHome: true, shortDescription: "Traditional sesame meal by-product milled after wood-pressed sesame oil extraction. High in plant protein for coastal Andhra curries.", variants: [{ sku: "SO-TLG-250", label: "250 g", pricePaise: 9500, stock: 28, sortOrder: 1 }, { sku: "SO-TLG-500", label: "500 g", pricePaise: 18000, stock: 19, sortOrder: 2 }, { sku: "SO-TLG-1KG", label: "1 kg", pricePaise: 34000, stock: 4, sortOrder: 3 }] },
  // SPICES & AVAKAY (3)
  { name: "Red Chilli Powder", teluguName: "కారం పొడి", slug: "red-chilli-powder", category: Category.SPICES_AVAKAY, featureOnHome: false, shortDescription: "Sun-dried Andhra red chillies, stem-cleaned and slow-milled for daily cooking. Balanced heat with natural crimson color.", variants: [{ sku: "SO-RCP-250", label: "250 g", pricePaise: 13500, stock: 30, sortOrder: 1 }, { sku: "SO-RCP-500", label: "500 g", pricePaise: 26000, stock: 20, sortOrder: 2 }, { sku: "SO-RCP-1KG", label: "1 kg", pricePaise: 49500, stock: 12, sortOrder: 3 }] },
  { name: "Pickle-Ready Red Chilli Powder", teluguName: "పచ్చడి కారం", slug: "pickle-ready-red-chilli-powder", category: Category.SPICES_AVAKAY, featureOnHome: false, shortDescription: "Thick-skinned pickle-grade red chilli powder milled specifically for Avakay and Magaya. Releases rich red color in sesame oil.", variants: [{ sku: "SO-PRC-250", label: "250 g", pricePaise: 15500, stock: 20, sortOrder: 1 }, { sku: "SO-PRC-500", label: "500 g", pricePaise: 29500, stock: 14, sortOrder: 2 }, { sku: "SO-PRC-1KG", label: "1 kg", pricePaise: 56500, stock: 8, sortOrder: 3 }] },
  { name: "Avakay", teluguName: "ఆవకాయ పచ్చడి", slug: "avakay", category: Category.SPICES_AVAKAY, featureOnHome: true, shortDescription: "Homestyle Andhra raw mango pickle cured with mustard, pickle-grade chilli, and our wood-pressed sesame oil. Packed in small batches.", variants: [{ sku: "SO-AVK-250", label: "250 g", pricePaise: 19500, stock: 18, sortOrder: 1 }, { sku: "SO-AVK-500", label: "500 g", pricePaise: 37500, stock: 12, sortOrder: 2 }, { sku: "SO-AVK-1KG", label: "1 kg", pricePaise: 72000, stock: 3, sortOrder: 3 }] }
];

async function main() {
  for (const p of PRODUCTS) {
    const { variants, ...data } = p;
    await prisma.product.upsert({
      where: { slug: data.slug },
      update: {},
      create: { ...data, imagePath: `/images/products/${data.slug}.jpg`, variants: { create: variants } }
    });
  }

  await prisma.siteSetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      freeShippingThresholdPaise: 99900,
      defaultShippingFeePaise: 4900,
      announcementText: "Free shipping on orders ₹999 and above · Code SATISH10 for 10% off.",
      shippingOrigin: "East Godavari District, Andhra Pradesh",
      supportHours: "Mon–Sat, 9:30 AM – 7:30 PM IST"
    }
  });

  const apZone = await prisma.shippingZone.upsert({
    where: { code: ShippingZoneCode.ANDHRA_PRADESH },
    update: {},
    create: { code: ShippingZoneCode.ANDHRA_PRADESH, name: "Andhra Pradesh", active: true }
  });
  const indiaZone = await prisma.shippingZone.upsert({
    where: { code: ShippingZoneCode.REST_OF_INDIA },
    update: {},
    create: { code: ShippingZoneCode.REST_OF_INDIA, name: "Rest of India", active: true }
  });
  await prisma.shippingZone.upsert({
    where: { code: ShippingZoneCode.INTERNATIONAL },
    update: {},
    create: { code: ShippingZoneCode.INTERNATIONAL, name: "International", active: false }
  });

  const existingOpts = await prisma.deliveryOption.count();
  if (existingOpts === 0) {
    await prisma.deliveryOption.createMany({
      data: [
        { zoneId: apZone.id, name: "Standard Delivery", feePaise: 4900, active: true, sortOrder: 1 },
        { zoneId: apZone.id, name: "Express Delivery (Set fee in Owner Studio)", feePaise: 9900, active: true, sortOrder: 2 },
        { zoneId: apZone.id, name: "Pickup from East Godavari", feePaise: 0, active: true, sortOrder: 3 },
        { zoneId: indiaZone.id, name: "Standard Pan-India Delivery", feePaise: 4900, active: true, sortOrder: 1 },
        { zoneId: indiaZone.id, name: "Express Air Delivery (Set fee in Owner Studio)", feePaise: 14900, active: true, sortOrder: 2 }
      ]
    });
  }

  await prisma.coupon.upsert({
    where: { code: "SATISH10" },
    update: {},
    create: { code: "SATISH10", discountType: DiscountType.PERCENT, discountValue: 10, minOrderPaise: 50000, maxDiscountPaise: 30000, maxUses: 500, active: true }
  });
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
