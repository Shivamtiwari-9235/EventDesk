/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#FAF7F2", elevated: "#FFFDF9" },
        sand: { DEFAULT: "#EDE6DA", dark: "#E2D9C8" },
        ink: { DEFAULT: "#1B1A17", muted: "#5C5852", subtle: "#8A847B" },
        terracotta: { DEFAULT: "#D9532B", hover: "#BF4420", soft: "#F7E5DF" },
        forest: { DEFAULT: "#1F4D3A", hover: "#173B2C", soft: "#E2EDE8" },
        border: { DEFAULT: "#DCD5C9", strong: "#B8B0A2" },
        danger: { DEFAULT: "#B42318", soft: "#FCECEB" },
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "4px",
        md: "6px",
        lg: "8px",
        stub: "12px",
      },
      boxShadow: {
        editorial: "0 1px 0 0 #DCD5C9",
        lift: "3px 3px 0 0 #1B1A17",
      },
    },
  },
  plugins: [],
};
