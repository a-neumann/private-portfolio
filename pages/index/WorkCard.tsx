import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";
import { sectionStyles } from "./sectionStyles";
import WorkPreview from "./WorkPreview";

export type Work = {
    title: string;
    description: string;
    organization: string;
    tags: string[];
    preview: boolean;
};

const styles = stylex.create({
    card: {
        position: "relative",
        minWidth: 0,
        minHeight: 50,
        backgroundColor: colors.workCard,
        fontSize: "0.8rem",
        lineHeight: 1.35,
    },
    rightCard: { marginTop: { default: 50, "@media (max-width: 700px)": 0 } },
    placeholder: { height: { default: 108, "@media (max-width: 700px)": 70 } },
    lastPlaceholder: { height: 50 },
    date: {
        position: "absolute",
        top: 0,
        left: 0,
        width: 37,
        height: 50,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.dark,
        color: colors.cream,
        fontWeight: 500,
        lineHeight: 1.15,
    },
    leftDate: {
        left: { default: "auto", "@media (max-width: 700px)": 0 },
        right: { default: 0, "@media (max-width: 700px)": "auto" },
    },
    details: {
        display: "flex",
        flexDirection: "column",
        minHeight: 108,
        paddingTop: "0.9rem",
        paddingBottom: "0.8rem",
        paddingRight: "1rem",
        paddingLeft: "3.5rem",
    },
    leftDetails: {
        paddingLeft: { default: "1rem", "@media (max-width: 700px)": "3.5rem" },
    },
    description: {
        maxWidth: "28ch",
        marginTop: 0,
        marginRight: 0,
        marginBottom: "1.1rem",
        marginLeft: 0,
    },
    leftDescription: {
        paddingRight: { default: "2.5rem", "@media (max-width: 700px)": 0 },
    },
    meta: {
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        alignItems: "baseline",
        gap: "0.5rem",
        marginTop: "auto",
    },
    organization: { fontWeight: 500 },
    tags: { color: colors.workTextMuted, textAlign: "right" },
});

export default function WorkCard({
    work,
    index,
}: {
    work?: Work;
    index: number;
}) {
    const left = index % 2 === 0;
    return (
        <article
            {...stylex.props(
                styles.card,
                !left && styles.rightCard,
                !work && styles.placeholder,
                !work && index === 3 && styles.lastPlaceholder,
            )}
            aria-hidden={work ? undefined : true}
        >
            <div
                {...stylex.props(styles.date, left && styles.leftDate)}
                aria-label={work ? "January 2022" : undefined}
            >
                <span>01</span>
                <span>22</span>
            </div>
            {work && (
                <div
                    {...stylex.props(
                        styles.details,
                        left && styles.leftDetails,
                    )}
                >
                    <h3 {...stylex.props(sectionStyles.visuallyHidden)}>
                        {work.title}
                    </h3>
                    <p
                        {...stylex.props(
                            styles.description,
                            left && styles.leftDescription,
                        )}
                    >
                        {work.description}
                    </p>
                    <div {...stylex.props(styles.meta)}>
                        <span>
                            at{" "}
                            <strong {...stylex.props(styles.organization)}>
                                {work.organization}
                            </strong>
                        </span>
                        <span {...stylex.props(styles.tags)}>
                            {work.tags.join(" ")}
                        </span>
                    </div>
                    {work.preview && <WorkPreview />}
                </div>
            )}
        </article>
    );
}
