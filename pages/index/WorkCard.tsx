import * as stylex from "@stylexjs/stylex";
import { useIntersectionObserver } from "usehooks-ts";
import { colors } from "./colors.stylex";
import WorkPreview, { type WorkImage } from "./WorkPreview";

export type WorkTag = `#${string}`;

export type Work = {
    description: string;
    date?: `${number}-${number}` | `${number}-${number}-${number}`;
    organization?: string;
    tags: WorkTag[];
    preview?: WorkImage | "placeholder";
    links?: { href: string; label: string }[];
};

const dateFormatter = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
});

const styles = stylex.create({
    card: {
        position: "relative",
        minWidth: 0,
        minHeight: 50,
        backgroundColor: colors.workCard,
        fontSize: "0.8rem",
        lineHeight: 1.35,
        clipPath: "inset(0 0 0 0)",
        transition:
            "clip-path 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease",
        "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
        },
    },
    dimmed: {
        opacity: { default: 0.25, ":focus-within": 1 },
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
            "@media (max-width: 700px)":
                "inset(0 calc(100% - 37px) calc(100% - 50px) 0)",
            "@media (prefers-reduced-motion: reduce)": "inset(0 0 0 0)",
            ":focus-within": "inset(0 0 0 0)",
        },
    },
    rightCard: { marginTop: { default: 50, "@media (max-width: 700px)": 0 } },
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
        fontWeight: 400,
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
        paddingLeft: "1rem",
    },
    dateAtStart: { paddingLeft: "3.5rem" },
    dateAtEnd: {
        paddingLeft: { default: "1rem", "@media (max-width: 700px)": "3.5rem" },
        paddingRight: {
            default: "3.5rem",
            "@media (max-width: 700px)": "1rem",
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
    tags: { color: colors.workTextMuted, marginLeft: "auto" },
});

export default function WorkCard({
    work,
    index,
    dimmed,
}: {
    work: Work;
    index: number;
    dimmed: boolean;
}) {
    const left = index % 2 === 0;
    const { ref, isIntersecting } = useIntersectionObserver({
        rootMargin: "0px 0px -12% 0px",
        freezeOnceVisible: true,
    });
    const { date, organization, preview, links } = work;

    return (
        <article
            ref={ref}
            {...stylex.props(
                styles.card,
                !left && styles.rightCard,
                dimmed && styles.dimmed,
                date &&
                    !isIntersecting &&
                    (left ? styles.unrevealedLeft : styles.unrevealed),
            )}
        >
            {date && (
                <time
                    {...stylex.props(styles.date, left && styles.leftDate)}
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
                        {work.tags.join(" ")}
                    </span>
                </div>
                {preview && <WorkPreview image={preview} />}
            </div>
        </article>
    );
}
