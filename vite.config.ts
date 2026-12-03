import vike from "vike/plugin";
import { defineConfig, loadEnv } from "vite";
import { imagetools } from "vite-imagetools";
import react from "@vitejs/plugin-react";
import stylex from "@stylexjs/unplugin";
import colorPalette from "./pages/index/colorPalette";

export default defineConfig(({ mode }) => ({
    define: {
        __USE_ALTCHA__: JSON.stringify(
            loadEnv(mode, process.cwd(), "").USE_ALTCHA === "true",
        ),
    },
    plugins: [
        imagetools(),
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
}));
