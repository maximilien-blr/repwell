export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--card)",
        ink: "var(--ink)",
        accent: "var(--blue)",
        muted: "var(--muted)",
      },
      animation: { bounceIn: "enter .25s ease-out" },
    },
  },
};
