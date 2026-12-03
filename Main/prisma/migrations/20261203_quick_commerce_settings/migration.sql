-- Safe Category enum migration mapping existing RAW_PANTRY rows to PANTRY or SPICES_AVAKAY
CREATE TYPE "Category_new" AS ENUM ('OILS', 'PANTRY', 'SPICES_AVAKAY');

ALTER TABLE "Product" ADD COLUMN "category_new" "Category_new";

UPDATE "Product"
SET "category_new" = CASE
  WHEN "category"::text = 'OILS' THEN 'OILS'::"Category_new"
  WHEN "slug" IN ('red-chilli-powder', 'pickle-ready-red-chilli-powder', 'avakay-andhra-mango-pickle')
    THEN 'SPICES_AVAKAY'::"Category_new"
  ELSE 'PANTRY'::"Category_new"
END;

ALTER TABLE "Product" ALTER COLUMN "category_new" SET NOT NULL;
ALTER TABLE "Product" DROP COLUMN "category";
ALTER TABLE "Product" RENAME COLUMN "category_new" TO "category";
DROP TYPE "Category";
ALTER TYPE "Category_new" RENAME TO "Category";

-- Add verified detail fields (nullable) and featureOnHome override
ALTER TABLE "Product"
  ADD COLUMN IF NOT EXISTS "featureOnHome" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "extractionTempC" INTEGER,
  ADD COLUMN IF NOT EXISTS "smokePointC" INTEGER,
  ADD COLUMN IF NOT EXISTS "origin" TEXT,
  ADD COLUMN IF NOT EXISTS "labTestUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "batchCode" TEXT,
  ADD COLUMN IF NOT EXISTS "fssaiNumber" TEXT;

-- Add active + sortOrder to ProductVariant
ALTER TABLE "ProductVariant"
  ADD COLUMN IF NOT EXISTS "active" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- Admin-controlled settings, shipping zones, and delivery options
CREATE TYPE "ShippingZoneCode" AS ENUM ('ANDHRA_PRADESH', 'REST_OF_INDIA', 'INTERNATIONAL');

CREATE TABLE IF NOT EXISTS "SiteSetting" (
  "id" TEXT PRIMARY KEY DEFAULT 'singleton',
  "freeShippingThresholdPaise" INTEGER NOT NULL DEFAULT 99900,
  "defaultShippingFeePaise" INTEGER NOT NULL DEFAULT 4900,
  "announcementText" TEXT NOT NULL DEFAULT 'Free shipping on orders ₹999 and above · Code SATISH10 for 10% off.',
  "announcementStartsAtUtc" TIMESTAMPTZ,
  "announcementEndsAtUtc" TIMESTAMPTZ,
  "shippingOrigin" TEXT NOT NULL DEFAULT 'East Godavari District, Andhra Pradesh',
  "fssaiNumber" TEXT,
  "supportPhone" TEXT,
  "supportEmail" TEXT,
  "supportHours" TEXT NOT NULL DEFAULT 'Mon–Sat, 9:30 AM – 7:30 PM IST',
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "ShippingZone" (
  "id" TEXT PRIMARY KEY,
  "code" "ShippingZoneCode" NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS "DeliveryOption" (
  "id" TEXT PRIMARY KEY,
  "zoneId" TEXT NOT NULL REFERENCES "ShippingZone"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "feePaise" INTEGER NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0
);
