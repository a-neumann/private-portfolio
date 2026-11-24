import * as stylex from "@stylexjs/stylex";
import AbilityGroup, { type AbilityGroupData } from "./AbilityGroup";
import SectionNav from "./SectionNav";
import { sectionStyles } from "./sectionStyles";

const abilities: AbilityGroupData[] = [
    {
        name: "engineering",
        columns: [
            {
                heading: "daily_basis",
                items: [
                    "TypeScript + React",
                    "Node or Python backends",
                    "OOP / software architecture design",
                    "Clean Code / Clean Architecture",
                    "Testing unit / Playwright / e2e",
                    "GitHub / CI",
                    "HTML / CSS / CSS-in-JS / browser APIs",
                    "REST / GraphQL / RPC",
                    "Ethereum / Crypto / Web3 / Ethers / Wagmi",
                    "Three.js",
                    "Security / OWASP",
                    "Docker / Linux / terminal",
                    "AI engineering, research, vibeworking",
                    "Databases SQL / NoSQL / KV caches",
                    "OrbitDB / IPFS / IPLD",
                ],
            },
            {
                heading: "familiar_with",
                items: [
                    "agentic systems development",
                    "pentesting / hacking",
                    "K8s / GCloud / Serverless",
                    "RAG and vector databases",
                    "Rust",
                ],
            },
        ],
    },
    {
        name: "design",
        columns: [
            {
                heading: "daily_basis",
                items: [
                    "Product thinking",
                    "Interaction design",
                    "Creative prototyping",
                ],
            },
            {
                heading: "familiar_with",
                items: ["Visual systems", "Motion and 3D exploration"],
            },
        ],
    },
];

const styles = stylex.create({
    groups: {
        display: "grid",
        gap: {
            default: "clamp(3rem, 8vh, 6rem)",
            "@media (max-width: 700px)": "3rem",
        },
    },
});

export default function AbilitiesSection() {
    return (
        <section
            {...stylex.props(sectionStyles.contentSection)}
            id="abilities"
            aria-labelledby="abilities-title"
        >
            <div {...stylex.props(sectionStyles.sectionInner)}>
                <h2
                    {...stylex.props(sectionStyles.sectionTitle)}
                    id="abilities-title"
                >
                    abilities
                </h2>
                <div {...stylex.props(styles.groups)}>
                    {abilities.map((group) => (
                        <AbilityGroup group={group} key={group.name} />
                    ))}
                </div>
                <SectionNav active="abilities" />
            </div>
        </section>
    );
}
