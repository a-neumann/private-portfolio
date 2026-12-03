import * as stylex from "@stylexjs/stylex";
import { useIntersectionObserver } from "usehooks-ts";
import { colors } from "./colors.stylex";
import { sectionStyles } from "./sectionStyles";
import { breakpoints } from "../breakpoints.stylex";

export type AbilityGroupData = {
    name: string;
    columns: { heading: string; items: [name: string, tag?: string][] }[];
};

const typeItem = stylex.keyframes({
    from: { clipPath: "inset(0 100% 0 0)" },
    to: { clipPath: "inset(0 0 0 0)" },
});

const styles = stylex.create({
    columns: {
        display: "grid",
        gridTemplateColumns: {
            default: "repeat(2, minmax(0, 1fr))",
            [breakpoints.mobile]: "1fr",
        },
        gap: { default: "5%", [breakpoints.mobile]: "2.2rem" },
        paddingTop: "2rem",
    },
    heading: {
        fontFamily: "Switzer, sans-serif",
        color: colors.textOnSectionMuted,
        fontSize: "0.95rem",
        fontWeight: 300,
        marginTop: 0,
        marginRight: 0,
        marginBottom: "1.5rem",
        marginLeft: 0,
    },
    list: { listStyle: "none", padding: 0, margin: 0 },
    item: {
        position: "relative",
        width: "fit-content",
        maxWidth: "100%",
        minHeight: "1.65em",
        lineHeight: 1.65,
        fontSize: {
            default: "0.82rem",
            [breakpoints.mobile]: "0.76rem",
        },
    },
    itemText: {
        display: "inline-block",
        maxWidth: "100%",
        overflowWrap: "anywhere",
        clipPath: {
            default: "inset(0 100% 0 0)",
            "@media (prefers-reduced-motion: reduce)": "inset(0 0 0 0)",
        },
        backgroundColor: {
            default: "transparent",
            [stylex.when.ancestor(":hover")]: colors.surfaceRaised,
            [stylex.when.ancestor(":focus-within")]: colors.surfaceRaised,
        },
        color: colors.textOnSection,
    },
    linkedItemText: {
        color: {
            default: colors.textOnSection,
            [breakpoints.desktop]: {
                [stylex.when.ancestor(":hover")]: colors.accent,
                [stylex.when.ancestor(":focus-within")]: colors.accent,
            },
            [breakpoints.mobile]: {
                [stylex.when.ancestor(":active")]: colors.accent,
            },
        },
        backgroundColor: {
            default: "transparent",
            [breakpoints.desktop]: {
                [stylex.when.ancestor(":hover")]: colors.surfaceRaised,
                [stylex.when.ancestor(":focus-within")]: colors.surfaceRaised,
            },
            [breakpoints.mobile]: {
                [stylex.when.ancestor(":active")]: colors.surfaceRaised,
            },
        },
    },
    revealedText: {
        animationName: {
            default: typeItem,
            "@media (prefers-reduced-motion: reduce)": "none",
        },
        animationFillMode: "both",
    },
    where: {
        position: "absolute",
        left: 0,
        top: 0,
        right: { default: null, [breakpoints.mobile]: 0 },
        bottom: { default: null, [breakpoints.mobile]: 0 },
        transform: {
            default: "translateX(-100%)",
            [breakpoints.mobile]: "none",
        },
        paddingRight: { default: "0.6rem", [breakpoints.mobile]: 0 },
        color: colors.accent,
        backgroundColor: {
            default: colors.surfaceHover,
            [breakpoints.mobile]: "transparent",
        },
        fontSize: "0.74rem",
        opacity: {
            default: 0,
            "@media (hover: none)": 1,
            [breakpoints.mobile]: 1,
            [stylex.when.ancestor(":hover")]: 1,
            [stylex.when.ancestor(":focus-within")]: 1,
        },
        pointerEvents: {
            default: "none",
            "@media (hover: none)": "auto",
            [breakpoints.mobile]: "auto",
            [stylex.when.ancestor(":hover")]: "auto",
            [stylex.when.ancestor(":focus-within")]: "auto",
        },
    },
    whereLabel: {
        display: { default: "inline", [breakpoints.mobile]: "none" },
    },
});

function AbilityColumn({
    column,
    onSelectTag,
}: {
    column: AbilityGroupData["columns"][number];
    onSelectTag: (tag: string) => void;
}) {
    const { ref, isIntersecting } = useIntersectionObserver({
        rootMargin: "0px 0px -10% 0px",
        freezeOnceVisible: true,
    });

    return (
        <div ref={ref}>
            <h4 {...stylex.props(styles.heading)}>{column.heading}</h4>
            <ul {...stylex.props(styles.list)}>
                {column.items.map(([item, tag], index) => (
                    <li
                        {...stylex.props(styles.item, stylex.defaultMarker())}
                        key={item}
                    >
                        <span
                            {...stylex.props(
                                styles.itemText,
                                tag ? styles.linkedItemText : undefined,
                                isIntersecting && styles.revealedText,
                            )}
                            style={{
                                animationDuration: `${Math.max(280, item.length * 20)}ms`,
                                animationDelay: `${index * 130}ms`,
                                animationTimingFunction: `steps(${item.length}, end)`,
                            }}
                        >
                            {item}
                        </span>
                        {tag && (
                            <a
                                {...stylex.props(styles.where)}
                                href="#works"
                                onClick={() => onSelectTag(tag)}
                                aria-label={`Where I've used ${item}`}
                            >
                                <span {...stylex.props(styles.whereLabel)}>
                                    where
                                </span>
                            </a>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function AbilityGroup({
    group,
    onSelectTag,
}: {
    group: AbilityGroupData;
    onSelectTag: (tag: string) => void;
}) {
    return (
        <div>
            <h3 {...stylex.props(sectionStyles.sectionBar)}>{group.name}</h3>
            <div {...stylex.props(styles.columns)}>
                {group.columns.map((column) => (
                    <AbilityColumn
                        column={column}
                        key={column.heading}
                        onSelectTag={onSelectTag}
                    />
                ))}
            </div>
        </div>
    );
}
