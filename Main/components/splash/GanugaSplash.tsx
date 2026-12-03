"use client";
import React, { useEffect, useState } from "react";

export function GanugaSplash() {
  const [visible, setVisible] = useState(true);
  const [canSkip, setCanSkip] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setCanSkip(true), 700);
    const t2 = window.setTimeout(() => setFading(true), 3200);
    const t3 = window.setTimeout(() => setVisible(false), 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => { if (canSkip) { setFading(true); setTimeout(() => setVisible(false), 260); } }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1B3022] px-6 text-center text-[#FBF9F4] transition-opacity duration-300 ${fading ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <svg viewBox="0 0 180 185" className="h-40 w-40" aria-hidden="true">
        <circle cx="90" cy="90" r="76" fill="#233C2B" stroke="#C99A49" strokeOpacity="0.45" strokeWidth="1.5" />
        <g className="animate-ganuga">
          <line x1="90" y1="24" x2="90" y2="156" stroke="#C99A49" strokeWidth="5" strokeLinecap="round" />
          <line x1="28" y1="90" x2="152" y2="90" stroke="#A67C37" strokeWidth="3" strokeLinecap="round" strokeDasharray="7 7" />
          <circle cx="90" cy="24" r="6.5" fill="#E6C17A" />
          <circle cx="90" cy="156" r="6.5" fill="#E6C17A" />
        </g>
        <circle cx="90" cy="90" r="22" fill="#142419" stroke="#C99A49" strokeWidth="2.5" />
        <circle cx="90" cy="90" r="9" fill="#E6C17A" />
        <path className="animate-oil-drop" d="M90 116 C90 116 84 125 84 130 A6 6 0 0 0 96 130 C96 125 90 116 90 116 Z" fill="#E6C17A" />
      </svg>
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-wide text-[#FBF9F4]">Satish Oils</h1>
      <p className="mt-1 font-telugu text-sm tracking-widest text-[#E6C17A]">గానుగ నూనె · WOOD-PRESSED PURITY</p>
      <p className="mt-4 text-xs text-[#FBF9F4]/60">{canSkip ? "Tap anywhere to enter" : "Pressing fresh oil..."}</p>
    </div>
  );
}
