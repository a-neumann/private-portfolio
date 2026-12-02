import vike from "vike/plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import stylex from "@stylexjs/unplugin";
import colorPalette from "./pages/index/colorPalette";

export default defineConfig({
    plugins: [
        stylex.vite({
            env: { colorPalette },
            useCSSLayers: { before: ["base"], prefix: "stylex" },
            unstable_moduleResolution: {
                type: "commonJS",
                rootDir: import.meta.dirname,
            },
        }),
        vike(),
        react(),
    ],
});
