import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#1b2a4a', // Dark Navy primary
          900: '#0b1329', // Deep dark navy
          950: '#060a17', // Pitch navy dark
        },
        brand: {
          blue: '#1e40af',
          sky: '#0284c7',
          cyan: '#06b6d4',
          accent: '#2563eb',
          glow: '#38bdf8',
        },
        industrial: {
          civil: '#f59e0b',     // Amber / warm sand
          mech: '#0284c7',      // Steel cyan/blue
          elec: '#8b5cf6',      // Electric violet/purple
          success: '#10b981',   // Emerald
          delayed: '#ef4444',   // Red/Orange alert
          neutral: '#64748b',   // Slate
        }
      },
      borderRadius: {
        lg: "var(--radius, 0.75rem)",
        md: "calc(var(--radius, 0.75rem) - 2px)",
        sm: "calc(var(--radius, 0.75rem) - 4px)",
      },
    },
  },
  plugins: [],
};
export default config;
