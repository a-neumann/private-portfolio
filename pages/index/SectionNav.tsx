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
        fontWeight: 500,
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
        textDecoration: { default: "none", ":hover": "underline" },
        textUnderlineOffset: "0.25em",
        paddingTop: "0.25rem",
        paddingBottom: "0.25rem",
        paddingLeft: "0.1rem",
        paddingRight: "0.1rem",
        whiteSpace: "nowrap",
        transition:
            "background-color 180ms ease, color 180ms ease, transform 180ms ease",
        transform: { default: "translateY(0)", ":hover": "translateY(-2px)" },
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
    },
    linkActive: { textDecoration: "underline" },
    heroLink: {
        backgroundColor: {
            default: "transparent",
            ":hover": colors.accent,
            ":focus-visible": colors.accent,
        },
    },
});

export default function SectionNav({
    active,
}: {
    active?: "abilities" | "works" | "contact";
}) {
    return (
        <nav
            {...stylex.props(styles.nav, active ? styles.section : styles.hero)}
            aria-label="Portfolio sections"
        >
            <a
                {...stylex.props(
                    styles.link,
                    !active && styles.heroLink,
                    active === "abilities" && styles.linkActive,
                )}
                href="#abilities"
                aria-current={active === "abilities" ? "location" : undefined}
            >
                abilities
            </a>
            <a
                {...stylex.props(
                    styles.link,
                    !active && styles.heroLink,
                    active === "works" && styles.linkActive,
                )}
                href="#works"
                aria-current={active === "works" ? "location" : undefined}
            >
                works
            </a>
            <a
                {...stylex.props(
                    styles.link,
                    !active && styles.heroLink,
                    active === "contact" && styles.linkActive,
                )}
                href="#contact"
                aria-current={active === "contact" ? "location" : undefined}
            >
                contact me
            </a>
        </nav>
    );
}
