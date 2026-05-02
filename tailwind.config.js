/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        muted: "#5b6770",
        line: "#d9e2e8",
        surface: "#f6f8f9",
        teal: "#0f766e",
        coral: "#d45f4a",
        amber: "#b7791f",
      },
      boxShadow: {
        soft: "0 12px 30px rgba(23, 32, 38, 0.08)",
      },
    },
  },
  plugins: [],
}
