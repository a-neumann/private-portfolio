import vike from "vike/plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import panda from "@pandacss/vite";

export default defineConfig({
    plugins: [panda(), vike(), react()],
});
