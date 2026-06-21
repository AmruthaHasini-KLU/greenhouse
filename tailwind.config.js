/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        forest: "#3B6D11",
        moss: "#639922",
        sage: "#97C459",
        paper: "#F7F4EC",
        ink: "#1A2421",
        amber: "#BA7517",
        rust: "#993C1D",
        muted: "#5F5E5A"
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"]
      }
    }
  },
  plugins: []
};
