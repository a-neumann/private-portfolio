import * as stylex from "@stylexjs/stylex";
import { useIntersectionObserver } from "usehooks-ts";
import { colors } from "./colors.stylex";
import WorkPreview, { type WorkImage } from "./WorkPreview";
import { breakpoints } from "../breakpoints.stylex";

export type Work = {
    description: string;
    date?: `${number}-${number}` | `${number}-${number}-${number}`;
    organization?: string;
    tags: string[];
    preview?: WorkImage;
    links?: { href: string; label: string }[];
};

const dateFormatter = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
});

const collapsedCardHeight = 6;

const styles = stylex.create({
    card: {
        position: "relative",
        minWidth: 0,
        minHeight: 50,
        backgroundColor: colors.surfaceWorkCard,
        fontSize: "0.8rem",
        lineHeight: 1.35,
        clipPath: "inset(0 0 0 0)",
        transition: "clip-path 680ms cubic-bezier(0.22, 1, 0.36, 1)",
        "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
        },
    },
    collapsedCard: {
        position: "relative",
        height: collapsedCardHeight,
        backgroundColor: colors.surfaceWorkCard,
        opacity: 0.25,
    },
    collapsedRightCard: {
        marginTop: {
            default: collapsedCardHeight,
            [breakpoints.mobile]: 0,
        },
    },
    unrevealed: {
        clipPath: {
            default: "inset(0 calc(100% - 37px) calc(100% - 50px) 0)",
            "@media (prefers-reduced-motion: reduce)": "inset(0 0 0 0)",
            ":focus-within": "inset(0 0 0 0)",
        },
    },
    unrevealedLeft: {
        clipPath: {
            default: "inset(0 0 calc(100% - 50px) calc(100% - 37px))",
            [breakpoints.mobile]: {
                "@media (prefers-reduced-motion: no-preference)":
                    "inset(0 calc(100% - 37px) calc(100% - 50px) 0)",
            },
            "@media (prefers-reduced-motion: reduce)": "inset(0 0 0 0)",
            ":focus-within": "inset(0 0 0 0)",
        },
    },
    rightCard: { marginTop: { default: 50, [breakpoints.mobile]: 0 } },
    marker: {
        position: "absolute",
        top: 0,
        left: 0,
        width: 37,
    },
    collapsedMarker: {
        height: collapsedCardHeight,
        backgroundColor: colors.surfaceContrast,
    },
    date: {
        height: 50,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.surfaceSection,
        color: colors.textOnSectionStrong,
        fontWeight: 400,
        lineHeight: 1.15,
    },
    leftCardMarker: {
        left: { default: "auto", [breakpoints.mobile]: 0 },
        right: { default: 0, [breakpoints.mobile]: "auto" },
    },
    details: {
        display: "flex",
        flexDirection: "column",
        minHeight: 108,
        paddingTop: "0.9rem",
        paddingBottom: "0.8rem",
        paddingRight: "1rem",
        paddingLeft: "1rem",
    },
    dateAtStart: { paddingLeft: "3.5rem" },
    dateAtEnd: {
        paddingLeft: { default: "1rem", [breakpoints.mobile]: "3.5rem" },
        paddingRight: {
            default: "3.5rem",
            [breakpoints.mobile]: "1rem",
        },
    },
    description: {
        maxWidth: "52ch",
        margin: "0 0 0.85rem",
    },
    meta: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        gap: "0.5rem",
        marginTop: "auto",
    },
    link: {
        fontWeight: { default: 400, ":hover": 700, ":focus-visible": 700 },
    },
    tags: {
        flexBasis: "100%",
        display: "flex",
        flexWrap: "wrap",
        columnGap: "1ch",
        textAlign: "left",
        color: colors.textWorkMuted,
    },
    tagGroup: { whiteSpace: "nowrap" },
    tag: {
        borderWidth: 0,
        padding: 0,
        color: "inherit",
        backgroundColor: "transparent",
        font: "inherit",
        cursor: "pointer",
        textDecoration: {
            default: "none",
            ":hover": "underline",
            ":focus-visible": "underline",
        },
    },
});

export default function WorkCard({
    work,
    index,
    collapsed,
    onSelectTag,
}: {
    work: Work;
    index: number;
    collapsed: boolean;
    onSelectTag: (tag: string) => void;
}) {
    const left = index % 2 === 0;
    const { ref, isIntersecting } = useIntersectionObserver({
        rootMargin: "0px 0px -12% 0px",
        freezeOnceVisible: true,
    });

    if (collapsed) {
        return (
            <div
                {...stylex.props(
                    styles.collapsedCard,
                    !left && styles.collapsedRightCard,
                )}
                aria-hidden="true"
            >
                <span
                    {...stylex.props(
                        styles.marker,
                        styles.collapsedMarker,
                        left && styles.leftCardMarker,
                    )}
                />
            </div>
        );
    }

    const { date, organization, preview, links } = work;

    return (
        <article
            ref={ref}
            {...stylex.props(
                styles.card,
                !left && styles.rightCard,
                date &&
                    !isIntersecting &&
                    (left ? styles.unrevealedLeft : styles.unrevealed),
            )}
        >
            {date && (
                <time
                    {...stylex.props(
                        styles.marker,
                        styles.date,
                        left && styles.leftCardMarker,
                    )}
                    dateTime={date}
                    aria-label={dateFormatter.format(new Date(date))}
                >
                    <span aria-hidden="true">{date.slice(5, 7)}</span>
                    <span aria-hidden="true">{date.slice(2, 4)}</span>
                </time>
            )}
            <div
                {...stylex.props(
                    styles.details,
                    date && (left ? styles.dateAtEnd : styles.dateAtStart),
                )}
            >
                <p {...stylex.props(styles.description)}>{work.description}</p>
                <div {...stylex.props(styles.meta)}>
                    {organization && <span>at {organization}</span>}
                    {links?.map(({ href, label }) => (
                        <a
                            {...stylex.props(styles.link)}
                            href={href}
                            key={href}
                        >
                            {label}
                        </a>
                    ))}
                    <span {...stylex.props(styles.tags)}>
                        {work.tags.map((tag, tagIndex) => (
                            <span {...stylex.props(styles.tagGroup)} key={tag}>
                                <button
                                    {...stylex.props(styles.tag)}
                                    type="button"
                                    onClick={() => onSelectTag(tag)}
                                    aria-label={`Show works tagged ${tag}`}
                                >
                                    {tag}
                                </button>
                                {tagIndex < work.tags.length - 1 && (
                                    <span aria-hidden="true">{" |"}</span>
                                )}
                            </span>
                        ))}
                    </span>
                </div>
                {preview && <WorkPreview image={preview} />}
            </div>
        </article>
    );
}
