import type { Config } from "vike/types";
import vikeReact from "vike-react/config";

// Default config (can be overridden by pages)
// https://vike.dev/config

const config: Config = {
    // https://vike.dev/head-tags
    title: "Andy — Product Engineer & Creative Developer",
    description:
        "Andy is a product engineer and creative developer building digital experiences with intent.",

    extends: [vikeReact],
    prerender: true,
};

export default config;
