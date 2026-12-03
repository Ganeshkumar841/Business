# Satish Oils — E-Commerce Storefront & Admin

Traditional cold-pressed (ganuga / గానుగ నూనె) oils and Andhra pantry e-commerce platform built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma (PostgreSQL), Auth.js, Zustand, and a swappable Razorpay payment module.

## Setup, Seed & Run
1. `npm install`
2. `cp .env.example .env` and configure `DATABASE_URL`, `AUTH_SECRET`, Google OAuth, Resend, and Razorpay test keys.
3. `npm run db:push && npm run db:seed` (loads all 10 products with `TODO` placeholders for final prices & images).
4. `npm run dev`
5. `npm test` (Vitest pricing & coupon unit tests) and `npm run test:e2e` (Playwright checkout happy path).

## Admin Account Setup
1. Sign in once via Google or Email Magic Link on `/account`.
2. Promote your account in PostgreSQL (`UPDATE "User" SET role = 'ADMIN' WHERE email = 'owner@satishoils.in';`).
3. Visit `/admin` to manage products, stock, sold-out toggles, IST sales, coupons, and orders.

## Deployment
Deploy to Vercel or Cloudflare Pages with PostgreSQL on Neon or Supabase.
