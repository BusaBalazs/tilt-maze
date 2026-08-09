/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Cool, blue-grey noir palette (per reference: foggy detective
        // office + engraved stone/bronze puzzle) -- warm tones are now
        // reserved for brass accents and the ink stamp, not the base.
        ink: "#15181d",
        paper: "#e4e0d4",
        parchment: "#c9cdd1",
        brass: "#a9803f",
        brassLight: "#cda866",
        wax: "#7c2a35",
        stone: "#343a42",
        stoneLight: "#565e68",
        night: "#0c0f13",
      },
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["'Crimson Pro'", "serif"],
        mono: ["'Courier New'", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
}
