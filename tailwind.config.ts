import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#070609",
        surface: "#0f0c12",
        "surface-hover": "#16111b",
        "border-subtle": "#241b28",
        crimson: {
          core: "#e11d48",
          bright: "#f43f5e",
          ember: "#ff4d5e",
        },
        ink: {
          primary: "#f4f4f5",
          muted: "#a1a1aa",
          subtle: "#71717a",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        "accent-glow": "0 0 36px -6px rgba(225, 29, 72, 0.42)",
        "accent-sm": "0 0 20px -6px rgba(225, 29, 72, 0.45)",
        "card-hover": "0 16px 42px -18px rgba(225, 29, 72, 0.24)",
      },
      backgroundImage: {
        "studio-mesh":
          "radial-gradient(ellipse 68% 58% at 78% 18%, rgba(190, 24, 48, 0.30) 0%, transparent 65%), radial-gradient(ellipse 55% 50% at 14% 28%, rgba(88, 28, 135, 0.24) 0%, transparent 68%), radial-gradient(ellipse 60% 45% at 52% 92%, rgba(153, 27, 27, 0.14) 0%, transparent 70%)",
        "subtle-grid":
          "linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "56px 56px",
      },
      keyframes: {
        "marquee-left": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-right": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0%)" },
        },
      },
      animation: {
        "marquee-left": "marquee-left 44s linear infinite",
        "marquee-right": "marquee-right 50s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
