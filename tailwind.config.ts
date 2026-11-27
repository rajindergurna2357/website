import type { Config } from "tailwindcss";

// Colours and fonts come from CSS variables in app/globals.css — rebrand there.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1200px" } },
    extend: {
      colors: {
        primary: { DEFAULT: "var(--color-primary)", dark: "var(--color-primary-dark)" },
        cream: "var(--color-cream)",
        sage: "var(--color-sage)",
        bg: "var(--color-bg)",
        ink: { DEFAULT: "var(--color-ink)", soft: "var(--color-ink-soft)" },
        line: "var(--color-line)",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: { brand: "var(--radius)" },
    },
  },
  plugins: [],
};
export default config;
