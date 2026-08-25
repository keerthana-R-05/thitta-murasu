/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B1224",
          900: "#10182B",
          800: "#172037",
          700: "#212C48",
          600: "#2C3958",
        },
        verdigris: {
          500: "#0F6E6E",
          400: "#159090",
          300: "#3FB3AB",
        },
        marigold: {
          500: "#E8A33D",
          400: "#F0B85C",
        },
        kumkum: {
          500: "#C1443B",
          400: "#D96157",
        },
        sage: {
          500: "#5A8F6B",
        },
        bone: "#EDEAE1",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["IBM Plex Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -8px rgba(0,0,0,0.45)",
      },
      backgroundImage: {
        "ripple-fade": "radial-gradient(circle, rgba(15,110,110,0.25) 0%, rgba(15,110,110,0) 70%)",
      },
    },
  },
  plugins: [],
}
