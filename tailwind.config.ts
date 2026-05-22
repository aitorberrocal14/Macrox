import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0f0f0f",
        surface: "#1a1a1a",
        "surface-2": "#222222",
        border: "#2a2a2a",
        accent: {
          DEFAULT: "#c8f135",
          hover: "#d4f55c",
          dim: "#9bbb1f",
        },
        secondary: {
          DEFAULT: "#f1a735",
          hover: "#f4b85a",
          dim: "#c4861f",
        },
        grasas: {
          DEFAULT: "#f16535",
          hover: "#f48360",
          dim: "#c44a1f",
        },
        text: {
          primary: "#f5f5f5",
          secondary: "#a1a1a1",
          muted: "#666666",
        },
        success: "#22c55e",
        danger: "#ef4444",
        warning: "#f1a735",
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
      },
      maxWidth: {
        mobile: "430px",
      },
    },
  },
  plugins: [],
};
export default config;
