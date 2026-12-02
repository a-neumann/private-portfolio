import check24 from "../../assets/works/check24.jpeg";
import edekaDigihz from "../../assets/works/edeka-digihz.png";
import stroetmannKundenportal from "../../assets/works/stroeatmann-kdportal.png";
import syteDraft from "../../assets/works/syte-draft.png";
import syteExplore from "../../assets/works/syte-explore.webp";
import syteProfit from "../../assets/works/syte-profit.webp";
import syteRenovate from "../../assets/works/syte-renovate.webp";
import syteSearch from "../../assets/works/syte-search.png";
import wwfRainforest from "../../assets/works/wwf-rainforest.png";
import type { Work } from "./WorkCard";

export const works: Work[] = [
    {
        date: "2026-10",
        description:
            "I prototyped NLGTm, an AI code reviewer that learned from hundreds of my reviews at syte. It calls out poor architecture and antipatterns.",
        organization: "syte",
        tags: ["#prototype", "#ai", "#architecture", "#agents", "#devops"],
    },
    {
        date: "2026-09-02",
        description:
            "The app team and I replaced syte’s custom Firebase authentication with a Better Auth service. It added single sign-on, API key management, passkeys and sync with our back office.",
        organization: "syte",
        tags: ["#auth", "#sso", "#backend", "#architecture"],
    },
    {
        date: "2026-07",
        description:
            "I helped rewrite an AI agent that tracks down zoning plans scattered across thousands of IT systems in Germany.",
        organization: "syte",
        tags: ["#ai", "#proptech", "#agents", "#backend"],
    },
    {
        date: "2026-05",
        description:
            "I became Head of Application Engineering and led a close-knit team. We used agentic AI to work much faster while keeping the codebase understandable and under our control.",
        organization: "syte",
        tags: ["#leadership", "#ai"],
    },
    {
        date: "2026-01",
        description:
            "I helped turn rough 3D building sketches into realistic AI renderings in the syte app.",
        organization: "syte",
        tags: [
            "#ai",
            "#3d",
            "#frontend",
            "#backend",
            "#agents",
            "#testing",
            "#devops",
            "#APIs",
        ],
    },
    {
        date: "2025-12",
        description:
            "I built syte Draft as a mini CAD prototype in Three.js. It grew into one of syte’s bestselling features, with tools to sketch buildings with floor and usages and generate roofs right in the browser.",
        organization: "syte",
        tags: [
            "#threejs",
            "#3d",
            "#product",
            "#prototype",
            "#frontend",
            "#architecture",
            "#ux-design",
        ],
        preview: {
            src: syteDraft,
            alt: "Two building models on a parcel in the syte Draft 3D editor",
        },
    },
    {
        date: "2025-12",
        description:
            "I built an open-source tool that generates an interface from an Ethereum contract’s ABI, making it easy to inspect and test the contract.",
        tags: ["#ethereum", "#opensource", "#crypto", "#frontend"],
        links: [
            {
                href: "https://github.com/a-neumann/abi-test/tree/main",
                label: "View on GitHub",
            },
        ],
    },
    {
        date: "2025-11-28",
        description:
            "I built a hackathon prototype to try x402 payments for AI requests.",
        organization: "syte",
        tags: ["#hackathon", "#x402", "#crypto", "#prototype", "#backend"],
    },
    {
        date: "2025-07",
        description:
            "I designed and built the frontend for DecenSpace, a blockchain marketplace for satellite communications founded by a friend. We won first place in the DePIN track at Colosseum’s Solana Breakout Hackathon.",
        tags: ["#hackathon", "#solana", "#crypto", "#frontend", "#ux-design"],
        links: [
            {
                href: "https://blog.colosseum.com/announcing-the-winners-of-the-solana-breakout-hackathon/",
                label: "See the results",
            },
        ],
    },
    {
        date: "2025-03",
        description:
            "I built the frontend for syte Renovate, which compares a building’s current energy performance, proposed improvements and projected results.",
        organization: "syte",
        tags: [
            "#typescript",
            "#product",
            "#pdf",
            "#frontend",
            "#architecture",
            "#ux-design",
        ],
        preview: {
            src: syteRenovate,
            alt: "syte Renovate dashboard showing projected energy savings and renovation costs",
        },
    },
    {
        date: "2024-05",
        description:
            "I built a PDF export that turns property data and rendered 3D maps into print-quality reports.",
        organization: "syte",
        tags: ["#pdf", "#maps", "#visual-design", "#backend"],
    },
    {
        date: "2023-09",
        description:
            "I designed syte Profit with our product manager and built the interactive calculator to see whether a building project would pay off.",
        organization: "syte",
        tags: [
            "#proptech",
            "#data",
            "#product",
            "#frontend",
            "#architecture",
            "#ux-design",
        ],
        preview: {
            src: syteProfit,
            alt: "syte Profit table comparing costs for three development scenarios",
        },
    },
    {
        date: "2023-05",
        description:
            "I built syte’s first AI assistant with my own agent loop and tool calls, back when both were still uncommon.",
        organization: "syte",
        tags: ["#ai", "#backend", "#agents"],
    },
    {
        date: "2023-03",
        description:
            "I helped build syte Search, a guided property search that lets users narrow down sites and explore the results on an interactive map. I designed the reusable question flow and built the results list and map.",
        organization: "syte",
        tags: [
            "#typescript",
            "#architecture",
            "#product",
            "#frontend",
            "#ux-design",
        ],
        preview: {
            src: syteSearch,
            alt: "syte Search screen with options for residential, commercial and other property searches",
        },
    },
    {
        date: "2022-10",
        description:
            "I joined syte full-time and built out tools for property search, interactive maps and development analysis with a team of three. I contributed 3,754 commits mailny to the frontend and opened 610 pull requests besides to many other repos.",
        organization: "syte",
        tags: [
            "#react",
            "#typescript",
            "#frontend",
            "#backend",
            "#architecture",
            "#testing",
            "#devops",
            "#APIs",
            "#design-systems",
            "#agile",
        ],
        preview: {
            src: syteExplore,
            alt: "Property development potential beside a map in syte Explore",
        },
    },
    {
        date: "2022-07",
        description:
            "I prototyped a data pipeline that exports 3D city models from 3DCityDB as glTF.",
        organization: "syte",
        tags: ["#prototype", "#3d"],
    },
    {
        date: "2022-02",
        description:
            "I built Stroetmann’s digital weekly flyer, which now reaches thousands of EDEKA customers.",
        tags: [
            "#frontend",
            "#retail",
            "#backend",
            "#architecture",
            "#testing",
            "#devops",
            "#APIs",
            "#ux-design",
            "#product",
        ],
        preview: {
            src: edekaDigihz,
            alt: "EDEKA’s digital weekly flyer showing grocery offers and category filters",
        },
        links: [
            {
                href: "https://werbung-ecenter-muenster-eins.stroetmann.de/",
                label: "View the flyer",
            },
            {
                href: "https://github.com/a-neumann/stroetmann_digihz",
                label: "View on GitHub",
            },
        ],
    },
    {
        date: "2021-09",
        description:
            "I built an interactive map for rainforest conservation donations with Brandung, an agency working with WWF.",
        tags: ["#maps", "#conservation", "#frontend"],
        preview: {
            src: wwfRainforest,
            alt: "WWF donation map with selectable hexagons over the Peruvian rainforest",
        },
    },
    {
        date: "2021-02",
        description:
            "Created a centralized B2B customer portal for a major food wholesaler serving over 80 independent EDEKA retailers, still in operation today.",
        tags: [
            "#b2b",
            "#retail",
            "#product",
            "#frontend",
            "#backend",
            "#architecture",
            "#testing",
            "#devops",
            "#APIs",
            "#ux-design",
        ],
        preview: {
            src: stroetmannKundenportal,
            alt: "Stroetmann customer portal home with tiles for orders, documents, deliveries and contacts",
        },
        links: [
            {
                href: "https://github.com/a-neumann/stroetmann_kundenportal/tree/main",
                label: "View on GitHub",
            },
        ],
    },
    {
        date: "2016-05",
        description:
            "I modernized CHECK24’s hotel comparison frontend and build stack. The team still uses TypeScript, React and modern bundlers.",
        tags: [
            "#frontend",
            "#typescript",
            "#architecture",
            "#design-systems",
            "#agile",
        ],
        preview: {
            src: check24,
            alt: "CHECK24 hotel comparison results for Berlin with filters and prices",
        },
    },
    {
        date: "2014-01",
        description:
            "I went full-time as a frontend developer at About Tea & Coffee in Cologne, where I built highly custom and quality eBay templates and redesigned the online shop for mobile.",
        tags: ["#frontend", "#ux-design"],
    },
    {
        date: "2011-12",
        description:
            "I ran an advertising agency near Cologne, creating websites and print designs and products for small businesses.",
        tags: ["#agency", "#visual-design"],
    },
    {
        date: "2011-06",
        description:
            "I earned my IHK Medienfachwirt qualification at Fachakademie Essen, where I studied print and digital media alongside business management.",
        tags: ["#media", "#education"],
    },
    {
        date: "2010-01",
        description:
            "At Impress Media, I designed print layouts, retouched images and created my first website designs.",
        tags: ["#design", "#print", "#visual-design", "#ux-design", "#agile"],
    },
    {
        date: "2005-05",
        description:
            "At Neumann Werbetechnik, I ran large-format printers and managed the company’s IT. I taught myself Adobe tools and started programming in C# and .NET.",
        tags: ["#print", "#dotnet"],
    },
];
