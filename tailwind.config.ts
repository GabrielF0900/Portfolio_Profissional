import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        /* telas em pé, como a de um celular */
        narrow: { raw: "(max-aspect-ratio: 9/10)" },
        /* telas baixas, como a de um notebook pequeno */
        low: { raw: "(max-height: 760px) and (min-aspect-ratio: 9/10)" },
        short: { raw: "(max-height: 640px) and (min-aspect-ratio: 9/10)" },
      },
      colors: {
        ink: "#050a18",
        star: "#f3f7ff",
        haze: "#c5d2ec",
        mist: "#96c8ff",
        ice: "#a9d4ff",
        amber: "#ffb070",
        apricot: "#ffc79a",
        panel: { DEFAULT: "#08122e", light: "#183680" },
      },
      boxShadow: {
        ember: "0 0 44px rgb(255 140 60 / 0.42)",
        outline: "inset 0 0 0 1.5px rgb(190 212 255 / 0.5)",
        "outline-strong": "inset 0 0 0 1.5px #dce8ff",
      },
      fontFamily: {
        sans: ["var(--font-text)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "sans-serif"],
      },
      transitionTimingFunction: { settle: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    },
  },
  plugins: [],
};

export default config;
