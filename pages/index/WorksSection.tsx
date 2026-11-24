import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";
import SectionNav from "./SectionNav";
import { sectionStyles } from "./sectionStyles";
import WorkCard, { type Work } from "./WorkCard";

const works: Work[] = [
    {
        title: "x402 AI payment prototype",
        description:
            "Built an x402 AI payment prototype as a hackathon project",
        organization: "syte",
        tags: ["#ai", "#crypto"],
        preview: false,
    },
    {
        title: "x402 AI payment prototype",
        description:
            "Built an x402 AI payment prototype as a hackathon project",
        organization: "syte",
        tags: ["#ai", "#crypto"],
        preview: true,
    },
];

const styles = stylex.create({
    area: { backgroundColor: colors.cream, color: colors.dark },
    title: { backgroundColor: colors.dark, color: colors.cream },
    timeline: {
        position: "relative",
        display: "grid",
        gridTemplateColumns: {
            default: "repeat(2, minmax(0, 1fr))",
            "@media (max-width: 700px)": "1fr",
        },
        alignItems: "start",
        columnGap: "1.4rem",
        rowGap: "1rem",
        marginTop: "0.5rem",
    },
    centerLine: {
        position: "absolute",
        top: "-1.5rem",
        bottom: 0,
        left: "50%",
        borderLeftWidth: 1,
        borderLeftStyle: "dotted",
        borderLeftColor: colors.workLine,
        pointerEvents: "none",
        display: { default: "block", "@media (max-width: 700px)": "none" },
    },
});

export default function WorksSection() {
    return (
        <section
            {...stylex.props(sectionStyles.contentSection, styles.area)}
            id="works"
            aria-labelledby="works-title"
        >
            <div {...stylex.props(sectionStyles.sectionInner)}>
                <h2
                    {...stylex.props(sectionStyles.sectionTitle, styles.title)}
                    id="works-title"
                >
                    works
                </h2>
                <div {...stylex.props(styles.timeline)}>
                    <div
                        {...stylex.props(styles.centerLine)}
                        aria-hidden="true"
                    />
                    {works.map((work, index) => (
                        <WorkCard
                            work={work}
                            index={index}
                            key={`${work.title}-${index}`}
                        />
                    ))}
                    {[2, 3].map((index) => (
                        <WorkCard index={index} key={index} />
                    ))}
                </div>
                <SectionNav active="works" />
            </div>
        </section>
    );
}
