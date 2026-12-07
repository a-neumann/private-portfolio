import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";
import SectionNav from "./SectionNav";
import { sectionStyles } from "./sectionStyles";
import WorkCard from "./WorkCard";
import { works } from "./works";
import { breakpoints } from "../breakpoints.stylex";

const styles = stylex.create({
    area: { backgroundColor: colors.surfacePage, color: colors.textOnPage },
    title: { color: colors.textOnPage },
    filter: {
        "@media print": { display: "none" },

        position: "sticky",
        top: "1rem",
        zIndex: 1,
        alignSelf: "flex-end",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        padding: "0.5rem 0.75rem",
        marginBottom: "0.75rem",
        backgroundColor: colors.surfaceSection,
        color: colors.textOnSectionStrong,
        fontSize: "0.78rem",
    },
    clear: {
        borderWidth: 0,
        padding: "0.15rem",
        color: colors.accent,
        backgroundColor: "transparent",
        textDecoration: "underline",
    },
    timeline: {
        "@media print": { display: "block", position: "static", marginTop: 0 },

        position: "relative",
        display: "grid",
        gridTemplateColumns: {
            default: "repeat(2, minmax(0, 1fr))",
            [breakpoints.mobile]: "1fr",
        },
        alignItems: "start",
        columnGap: "1.4rem",
        rowGap: "1rem",
        marginTop: "0.5rem",
    },
    centerLine: {
        "@media print": { display: "none" },

        position: "absolute",
        top: "-1.5rem",
        bottom: 0,
        left: "50%",
        borderLeftWidth: 1,
        borderLeftStyle: "dotted",
        borderLeftColor: colors.borderWork,
        pointerEvents: "none",
        display: { default: "block", [breakpoints.mobile]: "none" },
    },
});

export default function WorksSection({
    selectedTag,
    onSelectTag,
    onClearTag,
}: {
    selectedTag?: string;
    onSelectTag: (tag: string) => void;
    onClearTag: () => void;
}) {
    return (
        <section
            {...stylex.props(
                sectionStyles.contentSection,
                styles.area,
                sectionStyles.printSection,
            )}
            id="works"
            aria-labelledby="works-title"
            tabIndex={-1}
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
                        styles.title,
                        sectionStyles.printTitle,
                    )}
                    id="works-title"
                >
                    works
                </h2>
                {selectedTag && (
                    <div {...stylex.props(styles.filter)}>
                        <span role="status">where: {selectedTag}</span>
                        <button
                            {...stylex.props(styles.clear)}
                            type="button"
                            onClick={onClearTag}
                            aria-label="Clear Works filter"
                        >
                            clear
                        </button>
                    </div>
                )}
                <div {...stylex.props(styles.timeline)}>
                    <div
                        {...stylex.props(styles.centerLine)}
                        aria-hidden="true"
                    />
                    {works.map((work, index) => (
                        <WorkCard
                            work={work}
                            index={index}
                            key={work.id}
                            onSelectTag={onSelectTag}
                            collapsed={
                                selectedTag !== undefined &&
                                !work.tags.includes(selectedTag)
                            }
                        />
                    ))}
                </div>
                <SectionNav active="works" />
            </div>
        </section>
    );
}
