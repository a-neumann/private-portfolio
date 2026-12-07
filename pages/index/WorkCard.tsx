import { printPage, printConditions } from "./printPage.stylex";
import { sectionStyles } from "./sectionStyles";
import * as stylex from "@stylexjs/stylex";
import { useIntersectionObserver } from "usehooks-ts";
import { colors } from "./colors.stylex";
import WorkPreview, { type WorkImage } from "./WorkPreview";
import { breakpoints } from "../breakpoints.stylex";

export type Work = {
    id: string;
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
    filteredCard: { display: { default: "none", "@media print": "grid" } },
    printLink: { "@media print": { color: "inherit", textDecoration: "none" } },
    metaItem: { "@media print": { marginLeft: "1.5mm" } },
    card: {
        "@media print": {
            display: "grid",
            gridTemplateColumns: "28mm minmax(0, 1fr)",
            gap: "3mm",
            minHeight: 0,
            paddingBlock: "1.4mm",
            clipPath: "none",
            transition: "none",
            backgroundColor: "transparent",
            borderTopWidth: "0.5pt",
            borderTopStyle: "dotted",
            borderTopColor: "#999",
            fontSize: "inherit",
            lineHeight: "inherit",
            breakInside: "avoid",
        },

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
        "@media print": { display: "none" },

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
        "@media screen": {
            clipPath: {
                default: "inset(0 calc(100% - 37px) calc(100% - 50px) 0)",
                "@media (prefers-reduced-motion: reduce)": "inset(0 0 0 0)",
                ":focus-within": "inset(0 0 0 0)",
            },
        },
    },
    unrevealedLeft: {
        "@media screen": {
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
    },
    rightCard: {
        "@media print": { marginTop: 0 },
        marginTop: { default: 50, [breakpoints.mobile]: 0 },
    },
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
        "@media print": {
            display: "block",
            position: "static",
            width: "fit-content",
            height: "fit-content",
            padding: {
                default: "0.55mm 1mm",
                [stylex.when.ancestor(`:${printConditions.cv}`, printPage)]: 0,
            },
            backgroundColor: {
                default: "#222",
                [stylex.when.ancestor(`:${printConditions.cv}`, printPage)]:
                    "transparent",
            },
            color: {
                default: "white",
                [stylex.when.ancestor(`:${printConditions.cv}`, printPage)]:
                    "black",
            },
            fontWeight: {
                default: 400,
                [stylex.when.ancestor(`:${printConditions.cv}`, printPage)]:
                    700,
            },
            printColorAdjust: "exact",
            fontFamily: '"Geist Mono", monospace',
            fontSize: "7.5pt",
            lineHeight: 1.35,
        },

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
        "@media print": {
            display: "block",
            gridColumn: "2",
            minHeight: 0,
            paddingLeft: 0,
            paddingRight: 0,
            paddingTop: 0,
            paddingBottom: 0,
        },

        display: "flex",
        flexDirection: "column",
        minHeight: 108,
        paddingTop: "0.9rem",
        paddingBottom: "0.8rem",
        paddingRight: "1rem",
        paddingLeft: "1rem",
    },
    dateAtStart: { "@media screen": { paddingLeft: "3.5rem" } },
    dateAtEnd: {
        "@media screen": {
            paddingLeft: { default: "1rem", [breakpoints.mobile]: "3.5rem" },
            paddingRight: {
                default: "3.5rem",
                [breakpoints.mobile]: "1rem",
            },
        },
    },
    description: {
        "@media print": { display: "inline", maxWidth: "none", margin: 0 },

        maxWidth: "52ch",
        margin: "0 0 0.85rem",
    },
    meta: {
        "@media print": { display: "inline", color: "#444", fontSize: "8.5pt" },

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
        display: { default: "flex", "@media print": "none" },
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

    const { date, organization, preview, links } = work;
    const siteUrl = import.meta.env.VITE_SITE_URL;
    const portfolioUrl = siteUrl
        ? new URL(`?ref=pdf#${work.id}`, siteUrl).href
        : undefined;
    const formattedDate = date && dateFormatter.format(new Date(date));

    return (
        <>
            {collapsed && (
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
            )}
            <article
                id={work.id}
                ref={collapsed ? undefined : ref}
                {...stylex.props(
                    styles.card,
                    collapsed && styles.filteredCard,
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
                        aria-label={formattedDate}
                    >
                        <span
                            {...stylex.props(sectionStyles.screenOnly)}
                            aria-hidden="true"
                        >
                            {date.slice(5, 7)}
                        </span>
                        <span
                            {...stylex.props(sectionStyles.screenOnly)}
                            aria-hidden="true"
                        >
                            {date.slice(2, 4)}
                        </span>
                        <span {...stylex.props(sectionStyles.printOnly)}>
                            {formattedDate}
                        </span>
                    </time>
                )}
                <div
                    {...stylex.props(
                        styles.details,
                        date && (left ? styles.dateAtEnd : styles.dateAtStart),
                    )}
                >
                    <p {...stylex.props(styles.description)}>
                        <span
                            {...stylex.props(
                                portfolioUrl !== undefined &&
                                    sectionStyles.screenOnly,
                            )}
                        >
                            {work.description}
                        </span>
                        {portfolioUrl && (
                            <a
                                {...stylex.props(
                                    sectionStyles.printOnly,
                                    styles.printLink,
                                )}
                                href={portfolioUrl}
                            >
                                {work.description}
                            </a>
                        )}
                    </p>
                    <div {...stylex.props(styles.meta)}>
                        {organization && (
                            <span {...stylex.props(styles.metaItem)}>
                                at {organization}
                            </span>
                        )}
                        {links?.map(({ href, label }) => (
                            <a
                                {...stylex.props(styles.link, styles.metaItem)}
                                href={href}
                                key={href}
                            >
                                {label}
                            </a>
                        ))}
                        <span {...stylex.props(styles.tags)}>
                            {work.tags.map((tag, tagIndex) => (
                                <span
                                    {...stylex.props(styles.tagGroup)}
                                    key={tag}
                                >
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
        </>
    );
}
