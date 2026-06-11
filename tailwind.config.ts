import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
      colors: {
        night: {
          950: "#04071a",
          900: "#080d2b",
          800: "#0d1440",
          700: "#141d57",
        },
        star: {
          gold: "#f5d97a",
          soft: "#ffe8a3",
          pale: "#fdf6dc",
        },
        rose: {
          warm: "#f4a0a0",
          soft: "#fdd5d5",
        },
        sage: {
          soft: "#a8c5a0",
        },
      },
      animation: {
        twinkle: "twinkle 3s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
      },
      keyframes: {
        twinkle: {
          "0%, 100%": { opacity: "0.3", transform: "scale(0.8)" },
          "50%": { opacity: "1", transform: "scale(1.2)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
