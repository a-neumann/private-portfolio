import type { Config } from "vike/types";
import vikeReact from "vike-react/config";

// Default config (can be overridden by pages)
// https://vike.dev/config

const config: Config = {
    // https://vike.dev/head-tags
    title: "Andy's freelance portfolio",
    description:
        "Product engineer, fullstack developer and digital alchemist. Let's build something with intent",

    extends: [vikeReact],
    prerender: true,
};

export default config;
