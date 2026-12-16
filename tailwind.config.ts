import type { Config } from "tailwindcss";

/**
 * Light "frosted glass" industrial theme.
 *
 * The `navy` scale is kept by name (it is used across every page) but now
 * describes the light surface system:
 *   navy-950 → recessed surface (inputs, insets, tracks)
 *   navy-900 → card surface (white glass)
 *   navy-800 → secondary button / chip
 *   navy-700 → hover state
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "Segoe UI Variable Text",
          "Segoe UI",
          "system-ui",
          "-apple-system",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Cascadia Mono",
          "Consolas",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      colors: {
        ink: {
          DEFAULT: "#1c2226",
          soft: "#3a4247",
          muted: "#6b7479",
          faint: "#9aa3a7",
        },
        canvas: {
          DEFAULT: "#e9ecea",
          light: "#f4f6f5",
          deep: "#dde2df",
        },
        navy: {
          50: "#fbfcfb",
          100: "#f7f8f7",
          200: "#f1f3f2",
          300: "#e8ebe9",
          400: "#dde1df",
          500: "#c9cfcc",
          600: "#dfe4e1",
          700: "#e4e8e6",
          800: "#eef1ef",
          900: "#ffffff",
          950: "#f3f5f4",
        },
        brand: {
          blue: "#2f5c67", // primary action (deep teal)
          deep: "#244852", // primary hover
          sky: "#4b818d",
          cyan: "#5f97a3",
          accent: "#2f5c67",
          glow: "#2f6b78", // accent text / links
        },
        // Muted teal replaces the neon cyan accent (matches the reference)
        cyan: {
          50: "#eef5f6",
          100: "#d8e8eb",
          200: "#b3d1d7",
          300: "#88b5be",
          400: "#6199a5",
          500: "#4b818d",
          600: "#3d6c77",
          700: "#335a63",
          800: "#2c4b53",
          900: "#263f46",
          950: "#16292e",
        },
        // Warm coral for alerts (matches the reference)
        red: {
          50: "#fef4f1",
          100: "#fde4dc",
          200: "#fac8b9",
          300: "#f5a28b",
          400: "#ee7c60",
          500: "#e4593e",
          600: "#cf462c",
          700: "#ab3722",
          800: "#8c2f20",
          900: "#73291e",
          950: "#40130c",
        },
        industrial: {
          civil: "#d08a1e",
          mech: "#4b818d",
          elec: "#7c6bd6",
          success: "#2f9e72",
          delayed: "#e4593e",
          neutral: "#6b7479",
        },
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.6rem",
        sm: "0.45rem",
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(28,34,38,0.04), 0 6px 20px -6px rgba(28,34,38,0.08)",
        float: "0 2px 6px rgba(28,34,38,0.05), 0 18px 40px -12px rgba(28,34,38,0.16)",
        pill: "0 1px 2px rgba(28,34,38,0.06), 0 4px 12px -4px rgba(28,34,38,0.10)",
        inset: "inset 0 1px 2px rgba(28,34,38,0.06)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.7" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s ease-out both",
        "pulse-ring": "pulse-ring 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
