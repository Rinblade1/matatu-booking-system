import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 50: "#EEF2F8", 100: "#D5DEEC", 500: "#1D4079", 700: "#12305E", 900: "#0B2545" },
        teal: { 50: "#E6F7F3", 100: "#C2EBE2", 500: "#0FA98B", 600: "#0B8D74", 700: "#08725E" },
        surface: "#F4F6F8",
        ink: "#1F2933",
        ok: "#16A34A", warn: "#D97706", bad: "#DC2626",
      },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      keyframes: {
        shimmer: { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(100%)" } },
        bar: { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(250%)" } },
        ring: { "0%": { transform: "scale(.6)", opacity: ".6" }, "100%": { transform: "scale(1.6)", opacity: "0" } },
        drift: { "0%,100%": { transform: "translateX(0)" }, "50%": { transform: "translateX(-14px)" } },
        dots: { "0%,20%": { opacity: ".2" }, "50%": { opacity: "1" }, "100%": { opacity: ".2" } },
      },
      animation: { shimmer: "shimmer 1.4s linear infinite", bar: "bar 1.1s ease-in-out infinite", ring: "ring 1.8s ease-out infinite", drift: "drift 9s ease-in-out infinite" },
      boxShadow: { lift: "0 1px 2px rgba(11,37,69,.06), 0 8px 24px -12px rgba(11,37,69,.18)", lifted: "0 2px 4px rgba(11,37,69,.06), 0 18px 36px -14px rgba(11,37,69,.30)" },
    },
  },
  plugins: [],
};
export default config;
