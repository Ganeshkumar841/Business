export const designTokens = {
  colors: {
    bgBase: "#FBF9F4",
    bgSurface: "#FFFFFF",
    bgParchment: "#F2ECE1",
    borderSubtle: "#E4DDD0",
    forest: "#1B3022",
    forestHover: "#132318",
    textPrimary: "#1C1917",
    textMuted: "#5C554E",
    brass: "#A67C37",
    brassLight: "#C99A49",
    kumkum: "#9E2A2B",
    success: "#23533A"
  },
  radii: { sm: "0.375rem", card: "1rem", pill: "9999px" },
  typography: {
    display: "'Cormorant Garamond', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    telugu: "'Noto Sans Telugu', sans-serif"
  },
  motion: { fastMs: 180, normalMs: 260, splashDurationMs: 3500, splashSkippableAfterMs: 700 }
} as const;
