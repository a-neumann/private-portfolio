import type { Work } from "./WorkCard";
import type { WorkImage } from "./WorkPreview";

const thumbnails = import.meta.glob<{ src: string; height: number }[]>(
    "../../assets/works/*.{jpeg,png,webp}",
    {
        eager: true,
        import: "default",
        query: "?h=185;370&format=webp&quality=84&as=metadata",
    },
);
const placeholders = import.meta.glob<string>(
    "../../assets/works/*.{jpeg,png,webp}",
    {
        eager: true,
        import: "default",
        query: "?w=24&h=24&fit=inside&format=webp&quality=50&inline",
    },
);
const expandedImages = import.meta.glob<string>(
    "../../assets/works/*.{jpeg,png,webp}",
    {
        eager: true,
        import: "default",
        query: "?w=1800&h=1440&fit=inside&format=webp&quality=84",
    },
);

function workPreview(filename: string, alt: string): WorkImage {
    const path = `../../assets/works/${filename}`;
    const src = thumbnails[path]?.find(({ height }) => height === 185)?.src;
    const src2x = thumbnails[path]?.find(({ height }) => height === 370)?.src;
    const placeholder = placeholders[path];
    const expandedSrc = expandedImages[path];

    if (!src || !src2x || !placeholder || !expandedSrc) {
        throw new Error(`Missing image variants for ${filename}`);
    }

    return { src, src2x, expandedSrc, placeholder, alt };
}

export const works: Work[] = [
    {
        id: "work-nlgtm",
        date: "2026-10",
        description:
            "I prototyped NLGTm, an AI code reviewer that learned from hundreds of my reviews at syte. It calls out poor architecture and antipatterns.",
        organization: "syte",
        tags: ["prototype", "ai", "architecture", "agents", "devops"],
    },
    {
        id: "work-syte-authentication",
        date: "2026-09-02",
        description:
            "The app team and I replaced syte’s custom Firebase authentication with a Better Auth service. It added single sign-on, API key management, passkeys and sync with our back office.",
        organization: "syte",
        tags: ["auth", "sso", "backend", "architecture"],
    },
    {
        id: "work-zoning-plans",
        date: "2026-07",
        description:
            "I helped rewrite an AI agent that tracks down zoning plans scattered across thousands of IT systems in Germany.",
        organization: "syte",
        tags: ["ai", "proptech", "agents", "backend"],
    },
    {
        id: "work-application-engineering",
        date: "2026-05",
        description:
            "I became Head of Application Engineering and led a close-knit team. We used agentic AI to work much faster while keeping the codebase understandable and under our control.",
        organization: "syte",
        tags: ["leadership", "ai"],
    },
    {
        id: "work-building-renderings",
        date: "2026-01",
        description:
            "I helped turn rough 3D building sketches into realistic AI renderings in the syte app.",
        organization: "syte",
        tags: [
            "ai",
            "3d",
            "frontend",
            "backend",
            "agents",
            "testing",
            "devops",
            "APIs",
        ],
    },
    {
        id: "work-syte-draft",
        date: "2025-12",
        description:
            "I built syte Draft as a mini CAD prototype in Three.js. It grew into one of syte’s bestselling features, with tools to sketch buildings with floor and usages and generate roofs right in the browser.",
        organization: "syte",
        tags: [
            "threejs",
            "3d",
            "product",
            "prototype",
            "frontend",
            "architecture",
            "ux-design",
        ],
        preview: workPreview(
            "syte-draft.png",
            "Two building models on a parcel in the syte Draft 3D editor",
        ),
    },
    {
        id: "work-abi-test",
        date: "2025-12",
        description:
            "I built an open-source tool that generates an interface from an Ethereum contract’s ABI, making it easy to inspect and test the contract.",
        tags: ["ethereum", "opensource", "crypto", "frontend"],
        links: [
            {
                href: "https://github.com/a-neumann/abi-test/tree/main",
                label: "View on GitHub",
            },
        ],
    },
    {
        id: "work-x402",
        date: "2025-11-28",
        description:
            "I built a hackathon prototype to try x402 payments for AI requests.",
        organization: "syte",
        tags: ["hackathon", "x402", "crypto", "prototype", "backend"],
    },
    {
        id: "work-decenspace",
        date: "2025-07",
        description:
            "I designed and built the frontend for DecenSpace, a blockchain marketplace for satellite communications founded by a friend. We won first place in the DePIN track at Colosseum’s Solana Breakout Hackathon.",
        tags: [
            "hackathon",
            "solana",
            "crypto",
            "frontend",
            "ux-design",
            "branding",
        ],
        links: [
            {
                href: "https://blog.colosseum.com/announcing-the-winners-of-the-solana-breakout-hackathon/",
                label: "See the results",
            },
        ],
    },
    {
        id: "work-syte-renovate",
        date: "2025-03",
        description:
            "I built the frontend for syte Renovate, which compares a building’s current energy performance, proposed improvements and projected results.",
        organization: "syte",
        tags: [
            "typescript",
            "product",
            "pdf",
            "frontend",
            "architecture",
            "ux-design",
        ],
        preview: workPreview(
            "syte-renovate.webp",
            "syte Renovate dashboard showing projected energy savings and renovation costs",
        ),
    },
    {
        id: "work-property-reports",
        date: "2024-05",
        description:
            "I built a PDF export that turns property data and rendered 3D maps into print-quality reports.",
        organization: "syte",
        tags: ["pdf", "maps", "visual-design", "backend"],
    },
    {
        id: "work-syte-profit",
        date: "2023-09",
        description:
            "I designed syte Profit with our product manager and built the interactive calculator to see whether a building project would pay off.",
        organization: "syte",
        tags: [
            "proptech",
            "data",
            "product",
            "frontend",
            "architecture",
            "ux-design",
        ],
        preview: workPreview(
            "syte-profit.webp",
            "syte Profit table comparing costs for three development scenarios",
        ),
    },
    {
        id: "work-syte-assistant",
        date: "2023-05",
        description:
            "I built syte’s first AI assistant with my own agent loop and tool calls, back when both were still uncommon.",
        organization: "syte",
        tags: ["ai", "backend", "agents"],
    },
    {
        id: "work-syte-search",
        date: "2023-03",
        description:
            "I helped build syte Search, a guided property search that lets users narrow down sites and explore the results on an interactive map. I designed the reusable question flow and built the results list and map.",
        organization: "syte",
        tags: [
            "typescript",
            "architecture",
            "product",
            "frontend",
            "ux-design",
        ],
        preview: workPreview(
            "syte-search.png",
            "syte Search screen with options for residential, commercial and other property searches",
        ),
    },
    {
        id: "work-syte-explore",
        date: "2022-10",
        description:
            "I joined syte full-time and built out tools for property search, interactive maps and development analysis with a team of three. I contributed 3,754 commits mailny to the frontend and opened 610 pull requests besides to many other repos.",
        organization: "syte",
        tags: [
            "react",
            "typescript",
            "frontend",
            "backend",
            "architecture",
            "testing",
            "devops",
            "APIs",
            "design-systems",
            "agile",
        ],
        preview: workPreview(
            "syte-explore.webp",
            "Property development potential beside a map in syte Explore",
        ),
    },
    {
        id: "work-city-models",
        date: "2022-07",
        description:
            "I prototyped a data pipeline that exports 3D city models from 3DCityDB as glTF.",
        organization: "syte",
        tags: ["prototype", "3d"],
    },
    {
        id: "work-stroetmann-flyer",
        date: "2022-02",
        description:
            "I built Stroetmann’s digital weekly flyer, which now reaches thousands of EDEKA customers.",
        tags: [
            "frontend",
            "retail",
            "backend",
            "architecture",
            "testing",
            "devops",
            "APIs",
            "ux-design",
            "product",
        ],
        preview: workPreview(
            "edeka-digihz.png",
            "EDEKA’s digital weekly flyer showing grocery offers and category filters",
        ),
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
        id: "work-wwf-rainforest",
        date: "2021-09",
        description:
            "I built an interactive map for rainforest conservation donations with Brandung, an agency working with WWF.",
        tags: ["maps", "conservation", "frontend"],
        preview: workPreview(
            "wwf-rainforest.png",
            "WWF donation map with selectable hexagons over the Peruvian rainforest",
        ),
    },
    {
        id: "work-stroetmann-portal",
        date: "2021-02",
        description:
            "Created a centralized B2B customer portal for a major food wholesaler serving over 80 independent EDEKA retailers, still in operation today.",
        tags: [
            "b2b",
            "retail",
            "product",
            "frontend",
            "backend",
            "architecture",
            "testing",
            "devops",
            "APIs",
            "ux-design",
        ],
        preview: workPreview(
            "stroeatmann-kdportal.png",
            "Stroetmann customer portal home with tiles for orders, documents, deliveries and contacts",
        ),
        links: [
            {
                href: "https://github.com/a-neumann/stroetmann_kundenportal/tree/main",
                label: "View on GitHub",
            },
        ],
    },
    {
        id: "work-check24-hotels",
        date: "2016-05",
        description:
            "I modernized CHECK24’s hotel comparison frontend and build stack. The team still uses TypeScript, React and modern bundlers.",
        tags: [
            "frontend",
            "typescript",
            "architecture",
            "design-systems",
            "agile",
        ],
        preview: workPreview(
            "check24.jpeg",
            "CHECK24 hotel comparison results for Berlin with filters and prices",
        ),
    },
    {
        id: "work-about-tea-and-coffee",
        date: "2014-01",
        description:
            "I went full-time as a frontend developer at About Tea & Coffee in Cologne, where I built highly custom and quality eBay templates and redesigned the online shop for mobile.",
        tags: ["frontend", "ux-design", "branding"],
    },
    {
        id: "work-advertising-agency",
        date: "2011-12",
        description:
            "I ran an advertising agency near Cologne, creating websites and print designs and products for small businesses.",
        tags: ["agency", "visual-design"],
    },
    {
        id: "work-medienfachwirt",
        date: "2011-06",
        description:
            "I earned my IHK Medienfachwirt qualification at Fachakademie Essen, where I studied print and digital media alongside business management.",
        tags: ["media", "education"],
    },
    {
        id: "work-impress-media",
        date: "2010-01",
        description:
            "At Impress Media, I designed print layouts, retouched images and created my first website designs.",
        tags: ["design", "print", "visual-design", "ux-design", "agile"],
    },
    {
        id: "work-neumann-werbetechnik",
        date: "2005-05",
        description:
            "At Neumann Werbetechnik, I ran large-format printers and managed the company’s IT. I taught myself Adobe tools and started programming in C# and .NET.",
        tags: ["print", "dotnet", "branding"],
    },
];
