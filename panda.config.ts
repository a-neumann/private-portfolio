import { defineConfig } from "@pandacss/dev";

export default defineConfig({
    hash: { className: true, cssVar: false },
    presets: ["@pandacss/preset-base", "@pandacss/preset-panda"],
    preflight: false,
    include: [
        "./src/**/*.{js,jsx,ts,tsx}",
        "./pages/**/*.{js,jsx,ts,tsx}",
        "./components/**/*.{js,jsx,ts,tsx}",
    ],
    exclude: [],
    theme: {
        extend: {},
    },
    outdir: "styled-system",
});
