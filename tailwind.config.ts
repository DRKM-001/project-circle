import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        emerald: {
          50: "#eef7f2",
          100: "#d7ecdf",
          600: "#2d6a4f",
          700: "#245540",
          800: "#1d4434",
        },
        // Dark arrival palette — warm, calm, a room you walk into.
        night: "#12100b",
        room: "#1b1812",
        card: "#221e17",
        line: "#3a332a",
        cream: "#f4efe4",
        sand: "#a89c86",
        ember: "#e3ab4f",
        emberdeep: "#c08a2e",
        sage: "#8fb996",
        ink: "#1a1a1a",
        paper: "#faf9f6",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        serif: ["Georgia", "ui-serif", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
