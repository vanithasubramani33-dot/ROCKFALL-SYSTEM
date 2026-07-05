/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Geological dark palette — charcoal/slate inspired by basalt rock
        basalt: {
          50:  "#f4f5f6",
          100: "#e8eaec",
          200: "#cdd1d6",
          300: "#adb4bc",
          400: "#8692a0",
          500: "#6a7685",
          600: "#556070",
          700: "#424e5c",
          800: "#333d49",
          900: "#1e2731",
          950: "#0d1115",
        },
        // Ochre/amber brand accent — safety helmet / warning tape colour
        ochre: {
          300: "#f3c96a",
          400: "#edb840",
          500: "#e8a532",
          600: "#d4921f",
          700: "#b87a14",
        },
        // Risk-level semantic colours used across the whole UI
        "risk-low":      "#3fa66e",
        "risk-medium":   "#e8a532",
        "risk-high":     "#dd6b20",
        "risk-critical": "#dc2626",
      },
      fontFamily: {
        sans:    ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono:    ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)",
      },
    },
  },
  plugins: [],
};
