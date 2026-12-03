import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "guntur-crimson": "#9E2A2B",
        "sesame-gold": "#E09F3E",
        "sesame-text": "#835500",
        success: "#1B6E3A",
        "on-success": "#FFFFFF",
        light: {
          primary: "#7D1017",
          "on-primary": "#FFFFFF",
          "primary-container": "#9E2A2B",
          "on-primary-container": "#FFDAD7",
          secondary: "#835500",
          "on-secondary": "#FFFFFF",
          "secondary-container": "#FEB956",
          "on-secondary-container": "#452B00",
          tertiary: "#00464C",
          "on-tertiary": "#FFFFFF",
          "tertiary-container": "#005F67",
          "on-tertiary-container": "#CBF9FF",
          error: "#BA1A1A",
          "on-error": "#FFFFFF",
          background: "#FDF9F3",
          "on-background": "#1C1C18",
          surface: "#FDF9F3",
          "surface-container-lowest": "#FFFFFF",
          "surface-container-low": "#F7F3ED",
          "surface-container": "#F1EDE7",
          "surface-container-high": "#EBE8E2",
          "on-surface": "#1C1C18",
          "on-surface-variant": "#58413F",
          outline: "#8B716F",
          "outline-variant": "#DFBFBC",
          "inverse-surface": "#31302D",
          "inverse-on-surface": "#F4F0EA"
        },
        dark: {
          primary: "#FFB3AE",
          "on-primary": "#68000C",
          secondary: "#FEB956",
          "on-secondary": "#452B00",
          tertiary: "#8BD2DB",
          "on-tertiary": "#00363B",
          background: "#141310",
          "on-background": "#E6E2DC",
          surface: "#141310",
          "surface-container-lowest": "#0F0E0B",
          "surface-container-low": "#1C1C18",
          "surface-container": "#20201C",
          "on-surface": "#E6E2DC",
          "outline-variant": "#58413F"
        }
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-proza)", "var(--font-telugu)", "system-ui", "sans-serif"],
        mono: ["var(--font-chivo-mono)", "ui-monospace", "monospace"],
        telugu: ["var(--font-telugu)", "sans-serif"]
      },
      fontSize: {
        "display-lg": ["52px", { lineHeight: "58px", letterSpacing: "-0.75px", fontWeight: "600" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "headline-lg": ["36px", { lineHeight: "42px", letterSpacing: "-0.4px", fontWeight: "600" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "-0.2px", fontWeight: "600" }],
        "title-lg": ["20px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "600" }],
        "mono-md": ["15px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" }],
        "mono-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.4px", fontWeight: "500" }]
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "64px"
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "4px",
        md: "4px",
        lg: "4px",
        full: "9999px"
      },
      transitionDuration: {
        state: "120ms",
        enter: "240ms",
        exit: "160ms"
      }
    }
  },
  plugins: []
};

export default config;
