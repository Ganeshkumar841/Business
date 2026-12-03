import type { Metadata } from "next";
import { Fraunces, Proza_Libre, Chivo_Mono, Noto_Sans_Telugu } from "next/font/google";
import "@/styles/globals.css";
import { SessionIntro } from "@/components/storefront/SessionIntro";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-fraunces" });
const proza = Proza_Libre({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-proza" });
const chivoMono = Chivo_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-chivo-mono" });
const notoTelugu = Noto_Sans_Telugu({ subsets: ["telugu"], weight: ["400", "600"], variable: "--font-telugu" });

export const metadata: Metadata = {
  title: { default: "Satish Oils — Oils, Pantry & Andhra Spices", template: "%s | Satish Oils" },
  description: "Quick-commerce storefront for Satish Oils: coconut, groundnut, white & black sesame oils, sesame seeds, thelagapindi, Guntur chilli powders, and Andhra avakay."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${proza.variable} ${chivoMono.variable} ${notoTelugu.variable}`}>
      <body className="min-h-screen bg-light-surface font-sans text-light-on-surface antialiased">
        <SessionIntro />
        {children}
      </body>
    </html>
  );
}
