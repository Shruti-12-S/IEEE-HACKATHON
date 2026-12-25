export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        brand: "#2563eb",
        mint: "#0f766e",
        cream: "#f5f1e6",
        charcoal: "#2a2a28",
        "charcoal-soft": "#5a5a55",
        "gs-green": "#8bd35f",
        "gs-yellow": "#f5e01a",
        "gs-lilac": "#e8c4ff",
        "gs-sky": "#6ec1ff",
        "gs-coral": "#ff7a5c",
        "gs-mint": "#a7f0ba",
        "gs-peach": "#ffcfb3"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        hand: ['"Shantell Sans"', "Inter", "cursive", "sans-serif"],
        script: ["Caveat", "cursive", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"]
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15, 23, 42, 0.08)",
        float: "0 8px 24px rgba(42, 42, 40, 0.08)"
      }
    }
  },
  plugins: []
};
