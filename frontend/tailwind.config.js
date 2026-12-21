/** @type {import('tailwindcss').Config} */
export default {
  content: { relative:true, files: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ] },
  theme: {
    extend: {
      colors: {
        canvas: "#FBFBF8",
        mist: "#DBE3E9",
        cornflower: {
          DEFAULT: "#ffb581",
          hover: "#ffc095",
          muted: "rgba(106, 166, 218, 0.15)"
        },
        pear: {
          DEFAULT: "#ffca9f",
          hover: "#ffd3b7",
          muted: "rgba(225, 229, 172, 0.15)"
        },
        obsidian: {
          DEFAULT: "#151520",
          deep: "#151716",
          surface: "#282b27",
          card: "#202320",
          border: "rgba(219, 227, 233, 0.08)",
          borderHover: "rgba(106, 166, 218, 0.35)"
        },
        graphite: {
          DEFAULT: "#242424",
          subtle: "#1C1C1C",
          border: "#333333"
        }
      },
      fontFamily: {
        serif: ['"Newsreader Variable"', 'Georgia', 'serif'],
        sans: ['"DM Sans Variable"', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        'glow-cornflower': '0 0 30px -5px rgba(106, 166, 218, 0.25)',
        'glow-pear': '0 0 30px -5px rgba(225, 229, 172, 0.2)',
      }
    },
  },
  plugins: [],
}
