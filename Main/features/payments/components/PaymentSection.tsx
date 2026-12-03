"use client";
import React, { useState } from "react";

export interface PaymentSectionProps {
  totalPaise: number;
  testMode?: boolean;
  onConfirmPayment: (method: "upi" | "card" | "netbanking") => Promise<void>;
}

export function PaymentSection({ totalPaise, testMode = true, onConfirmPayment }: PaymentSectionProps) {
  const [method, setMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [loading, setLoading] = useState(false);

  return (
    <section className="rounded-card border border-[var(--color-border)] bg-surface p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-ink">Payment</h2>
        {testMode && <span className="rounded-pill bg-amber-100 px-3 py-1 text-xs font-semibold text-amberGold">Razorpay Test Mode</span>}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {(["upi", "card", "netbanking"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMethod(item)}
            className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
              method === item ? "border-amberGold bg-amber-50/70 text-ink" : "border-[var(--color-border)] text-muted"
            }`}
          >
            {item === "upi" ? "UPI / QR" : item === "card" ? "Credit / Debit Card" : "Netbanking"}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={async () => { setLoading(true); try { await onConfirmPayment(method); } finally { setLoading(false); } }}
        className="mt-6 w-full rounded-pill bg-amberGold px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-amberGoldHover disabled:opacity-60"
      >
        {loading ? "Processing payment..." : `Pay ₹${(totalPaise / 100).toFixed(2)} securely`}
      </button>
    </section>
  );
}
