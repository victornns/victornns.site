import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        "3xl": "1760px",
      },
      colors: {
        muted: "#737373",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      zIndex: {
        // Stacking order (low to high): fixed navbar, then a drawer's
        // overlay/content, then the mobile menu toggle button (so its
        // animated X stays visible above the drawer it opens, over the
        // drawer's own close button), then an "elevated" drawer (one with its own close
        // button, e.g. project details) that doesn't need the toggle
        // showing through on top of it.
        navbar: "30",
        drawer: "60",
        "drawer-content": "70",
        "menu-toggle": "80",
        "drawer-elevated": "85",
        "drawer-content-elevated": "90",
      },
      keyframes: {
        "scroll-cue": {
          "0%": { transform: "translateY(-0.375rem)", opacity: "0" },
          "50%": { opacity: "1" },
          "100%": { transform: "translateY(0.375rem)", opacity: "0" },
        },
        "drawer-slide-in": {
          from: { transform: "translate3d(100%, 0, 0)" },
          to: { transform: "translate3d(0, 0, 0)" },
        },
        "drawer-slide-out": {
          from: { transform: "translate3d(0, 0, 0)" },
          to: { transform: "translate3d(100%, 0, 0)" },
        },
        "overlay-fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "page-enter": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "overlay-fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.2, 0.7, 0.1, 1)",
      },
      animation: {
        "scroll-cue": "scroll-cue 1.8s ease-in-out infinite",
        "drawer-slide-in":
          "drawer-slide-in 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "drawer-slide-out":
          "drawer-slide-out 240ms cubic-bezier(0.4, 0, 1, 1) forwards",
        "overlay-fade-in": "overlay-fade-in 200ms ease-out forwards",
        "overlay-fade-out": "overlay-fade-out 200ms ease-out forwards",
        "page-enter": "page-enter 280ms ease-out",
      },
    },
  },
} satisfies Config;
