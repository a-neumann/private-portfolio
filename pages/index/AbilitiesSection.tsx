import * as stylex from "@stylexjs/stylex";
import AbilityGroup, { type AbilityGroupData } from "./AbilityGroup";
import SectionNav from "./SectionNav";
import { sectionStyles } from "./sectionStyles";
import type { WorkTag } from "./WorkCard";

const abilities: AbilityGroupData[] = [
    {
        name: "engineering",
        columns: [
            {
                heading: "daily basis",
                items: [
                    ["TypeScript + React", "#typescript"],
                    ["Node or Python backends", "#backend"],
                    ["OOP / software architecture design", "#architecture"],
                    ["Clean Code / Clean Architecture", "#architecture"],
                    ["Testing unit / Playwright / e2e"],
                    ["GitHub / CI"],
                    ["HTML / CSS / CSS-in-JS / browser APIs", "#frontend"],
                    ["REST / GraphQL / RPC"],
                    ["Ethereum / Crypto / Web3 / Ethers / Wagmi", "#crypto"],
                    ["Three.js", "#threejs"],
                    ["Security / OWASP", "#auth"],
                    ["Docker / Linux / terminal"],
                    ["AI engineering, research, vibeworking", "#ai"],
                    ["Databases SQL / NoSQL / KV caches"],
                    ["OrbitDB / IPFS / IPLD"],
                ],
            },
            {
                heading: "familiar with",
                items: [
                    ["agentic systems development", "#agents"],
                    ["pentesting / hacking"],
                    ["K8s / GCloud / Serverless"],
                    ["RAG and vector databases"],
                    ["Rust"],
                ],
            },
        ],
    },
    {
        name: "design",
        columns: [
            {
                heading: "daily basis",
                items: [
                    ["Product thinking", "#product"],
                    ["Interaction design", "#interaction"],
                    ["Creative prototyping", "#prototype"],
                ],
            },
            {
                heading: "familiar with",
                items: [
                    ["Visual systems", "#visual-design"],
                    ["Motion and 3D exploration", "#3d"],
                ],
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

export default function AbilitiesSection({
    onSelectTag,
}: {
    onSelectTag: (tag: WorkTag) => void;
}) {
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
                        <AbilityGroup
                            group={group}
                            key={group.name}
                            onSelectTag={onSelectTag}
                        />
                    ))}
                </div>
                <SectionNav active="abilities" />
            </div>
        </section>
    );
}
