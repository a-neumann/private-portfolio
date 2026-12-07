import * as stylex from "@stylexjs/stylex";
import AbilityGroup, { type AbilityGroupData } from "./AbilityGroup";
import SectionNav from "./SectionNav";
import { sectionStyles } from "./sectionStyles";
import { breakpoints } from "../breakpoints.stylex";

const abilities: AbilityGroupData[] = [
    {
        name: "engineering",
        columns: [
            {
                heading: "daily basis",
                items: [
                    ["TypeScript + React", "frontend"],
                    ["Node or Python backends", "backend"],
                    ["OOP / software architecture design", "architecture"],
                    ["Clean Code / Clean Architecture", "architecture"],
                    ["Testing e2e, unit", "testing"],
                    ["GitHub / CI", "devops"],
                    ["HTML / CSS / CSS-in-JS / browser APIs", "frontend"],
                    ["REST / GraphQL / RPC", "APIs"],
                    ["Ethereum / Crypto / Web3 / Ethers / Wagmi", "crypto"],
                    ["Three.js", "threejs"],
                    ["Security / OWASP", "auth"],
                    ["Docker / Linux / terminal"],
                    ["AI engineering, research, vibeworking", "ai"],
                    ["SQL and NoSQL Databases / KV caches", "backend"],
                    ["OrbitDB / IPFS / IPLD"],
                ],
            },
            {
                heading: "familiar with",
                items: [
                    ["agentic systems development", "agents"],
                    ["pentesting / hacking"],
                    ["K8s / GCloud / Serverless", "devops"],
                    ["RAG and vector databases", "agents"],
                    ["Elasticsearch", "backend"],
                    ["Rust (just learning)"],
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
                    ["Design theory", "ux-design"],
                    ["Typography", "ux-design"],
                    ["UX design", "ux-design"],
                    ["Product thinking", "product"],
                    ["Creative prototyping", "product"],
                    ["Branding / CD", "branding"],
                    ["Figma", "ux-design"],
                    ["Adobe Photoshop / InDesign / Illustrator", "ux-design"],
                    ["Print / layout design"],
                    ["Generative models"],
                    ["Component libraries / MUI", "design-systems"],
                    ["Design tokens / systems", "design-systems"],
                ],
            },
            {
                heading: "familiar with",
                items: [
                    ["Midjourney"],
                    ["Blender"],
                    ["Hand drawing"],
                    ["Krea"],
                ],
            },
        ],
    },
    {
        name: "personal",
        columns: [
            {
                heading: "daily basis",
                items: [
                    ["Team leadership", "leadership"],
                    ["Scrum / Kanban", "agile"],
                    ["Creativity / conceptual thinking", "product"],
                    ["High performance teams", "agile"],
                    ["Economic thinking"],
                ],
            },
            {
                heading: "familiar with",
                items: [
                    ["Hiring / Technical interviewing"],
                    ["Didactics / teaching"],
                    ["Software and copyright law"],
                    ["Project management"],
                    ["Brewing really good espresso"],
                ],
            },
        ],
    },
];

const styles = stylex.create({
    groups: {
        display: { default: "grid", "@media print": "block" },
        gap: {
            default: "clamp(3rem, 8vh, 6rem)",
            [breakpoints.mobile]: "3rem",
        },
    },
});

export default function AbilitiesSection({
    onSelectTag,
}: {
    onSelectTag: (tag: string) => void;
}) {
    return (
        <section
            {...stylex.props(
                sectionStyles.contentSection,
                sectionStyles.printSection,
            )}
            id="abilities"
            aria-labelledby="abilities-title"
        >
            <div
                {...stylex.props(
                    sectionStyles.sectionInner,
                    sectionStyles.printInner,
                )}
            >
                <h2
                    {...stylex.props(
                        sectionStyles.sectionTitle,
                        sectionStyles.printTitle,
                    )}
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
