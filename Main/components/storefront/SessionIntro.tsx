"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";

const STORAGE_KEY = "satish_oils_intro_seen_v1";

/**
 * First-visit-per-device 3-second intro (localStorage).
 * Renders as a non-blocking overlay above already-mounted, crawler-indexable page content.
 * No buttons, no skip, no replay.
 */
export function SessionIntro() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") return;
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setVisible(true);
    const fadeDelay = reduced ? 1200 : 2760;
    const hideDelay = reduced ? 1320 : 3000;
    const t1 = window.setTimeout(() => setFading(true), fadeDelay);
    const t2 = window.setTimeout(() => setVisible(false), hideDelay);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-light-surface px-6 text-center transition-opacity duration-enter ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      <Image src="/brand/logo.jpg" alt="" width={144} height={144} className="rounded-sm" priority />
      <p className="mt-4 font-telugu text-lg font-semibold text-light-primary">గానుగ నూనె</p>
      <p className="mt-1 text-sm text-light-on-surface-variant">Pure Andhra oils and pantry staples, pressed fresh in East Godavari.</p>
    </div>
  );
}
