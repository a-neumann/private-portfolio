import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";

const styles = stylex.create({
    nav: {
        display: "flex",
        gap: {
            default: "clamp(2rem, 7vw, 7rem)",
            "@media (max-width: 700px)": "0.5rem",
        },
        justifyContent: {
            default: "flex-end",
            "@media (max-width: 700px)": "space-between",
        },
        alignItems: "center",
        fontSize: { default: "0.83rem", "@media (max-width: 700px)": "0.7rem" },
        fontWeight: 400,
    },
    hero: {
        position: "absolute",
        zIndex: 2,
        right: {
            default: "max(8%, calc((100% - 1300px) / 2))",
            "@media (max-width: 700px)": "6%",
        },
        left: { default: null, "@media (max-width: 700px)": "6%" },
        bottom: { default: "5%", "@media (max-width: 700px)": "4%" },
    },
    section: {
        marginTop: "auto",
        paddingTop: "clamp(3rem, 9vh, 7rem)",
        paddingBottom: "2rem",
    },
    link: {
        position: "relative",
        isolation: "isolate",
        display: "inline-block",
        overflow: "hidden",
        textDecoration: "none",
        paddingTop: "0.25rem",
        paddingBottom: "0.25rem",
        paddingLeft: "0.1rem",
        paddingRight: "0.1rem",
        whiteSpace: "nowrap",
        color: {
            default: "inherit",
            ":hover": colors.textOnPageStrong,
            ":focus-visible": colors.textOnPageStrong,
        },
    },
    linkText: {
        position: "relative",
        zIndex: 1,
        textUnderlineOffset: "0.25em",
    },
    linkActive: { textDecoration: "underline" },
    imprintLink: {
        color: {
            default: "color-mix(in srgb, currentColor 68%, transparent)",
            ":hover": "inherit",
            ":focus-visible": "inherit",
        },
        textDecoration: {
            default: "none",
            ":hover": "underline",
            ":focus-visible": "underline",
        },
        textUnderlineOffset: "0.25em",
    },
    desktopImprintLink: {
        display: {
            default: "inline-block",
            "@media (max-width: 700px)": "none",
        },
        marginInlineEnd: "auto",
    },
    mobileImprintLink: {
        display: {
            default: "none",
            "@media (max-width: 700px)": "inline-block",
        },
    },
    fill: {
        position: "absolute",
        inset: 0,
        zIndex: 0,
        backgroundColor: colors.accent,
        pointerEvents: "none",
        opacity: {
            default: 0,
            [stylex.when.ancestor(":hover")]: 1,
            [stylex.when.ancestor(":focus-visible")]: 1,
        },
        transformOrigin: "left center",
        transform: {
            default: "scaleX(0)",
            [stylex.when.ancestor(":hover")]: "scaleX(1)",
            [stylex.when.ancestor(":focus-visible")]: "scaleX(1)",
        },
        transition: {
            default: "none",
            [stylex.when.ancestor(":hover")]: "transform 160ms ease-out",
        },
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
    },
});

function ImprintLink({ desktop = false }: { desktop?: boolean }) {
    return (
        <a
            {...stylex.props(
                styles.link,
                styles.imprintLink,
                desktop ? styles.desktopImprintLink : styles.mobileImprintLink,
            )}
            href="/impressum"
            data-vike="false"
        >
            imprint
        </a>
    );
}

export default function SectionNav({
    active,
}: {
    active?: "abilities" | "works" | "contact";
}) {
    return (
        <nav
            {...stylex.props(styles.nav, active ? styles.section : styles.hero)}
            aria-label={
                active === "contact"
                    ? "Portfolio sections and imprint"
                    : "Portfolio sections"
            }
        >
            {active === "contact" && <ImprintLink desktop />}
            <a
                {...stylex.props(styles.link, stylex.defaultMarker())}
                href="#abilities"
                aria-current={active === "abilities" ? "location" : undefined}
            >
                <span {...stylex.props(styles.fill)} aria-hidden="true" />
                <span
                    {...stylex.props(
                        styles.linkText,
                        active === "abilities" && styles.linkActive,
                    )}
                >
                    abilities
                </span>
            </a>
            <a
                {...stylex.props(styles.link, stylex.defaultMarker())}
                href="#works"
                aria-current={active === "works" ? "location" : undefined}
            >
                <span {...stylex.props(styles.fill)} aria-hidden="true" />
                <span
                    {...stylex.props(
                        styles.linkText,
                        active === "works" && styles.linkActive,
                    )}
                >
                    works
                </span>
            </a>
            <a
                {...stylex.props(styles.link, stylex.defaultMarker())}
                href="#contact"
                aria-current={active === "contact" ? "location" : undefined}
            >
                <span {...stylex.props(styles.fill)} aria-hidden="true" />
                <span
                    {...stylex.props(
                        styles.linkText,
                        active === "contact" && styles.linkActive,
                    )}
                >
                    contact me
                </span>
            </a>
            {active === "contact" && <ImprintLink />}
        </nav>
    );
}
