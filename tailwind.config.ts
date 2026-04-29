import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Distinct serif for politician names and headlines — gives
        // editorial weight, distinguishes us from generic SaaS UIs.
        serif: ['"Fraunces"', "ui-serif", "Georgia", "serif"],
        // Clean modern grotesk for body / UI.
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
        // Tabular monospace for numbers — return %, dates, dollar amounts.
        // Aligns columns visually, makes the data feel terminal-grade.
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        // Custom dark palette — not pure black, slightly warm.
        ink: {
          950: "#0a0a0c",
          900: "#111114",
          800: "#1a1a1f",
          700: "#26262d",
          600: "#3a3a44",
          500: "#5a5a66",
          400: "#888894",
          300: "#a8a8b4",
          200: "#c8c8d0",
          100: "#e8e8ec",
        },
        // Returns: green for gains, red for losses. Desaturated so they
        // feel data-grade, not video-game-grade.
        gain: { DEFAULT: "#3fb87a", dim: "#2a7d54" },
        loss: { DEFAULT: "#e2625a", dim: "#9d4540" },
        // Accent for interactive bits (links, focus rings).
        accent: { DEFAULT: "#3fb87a", dim: "#2a7d54" },
      },
      letterSpacing: {
        wider: ".08em",
        widest: ".18em",
      },
    },
  },
  plugins: [],
};

export default config;
