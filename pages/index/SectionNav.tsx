import * as stylex from "@stylexjs/stylex";
import NavigationLink from "../../components/NavigationLink";
import SecondaryLink from "../../components/SecondaryLink";
import { breakpoints } from "../breakpoints.stylex";

const styles = stylex.create({
    nav: {
        "@media print": { display: "none" },

        display: "flex",
        gap: {
            default: "clamp(2rem, 7vw, 7rem)",
            [breakpoints.mobile]: "0.5rem",
        },
        justifyContent: {
            default: "flex-end",
            [breakpoints.mobile]: "space-between",
        },
        alignItems: "center",
        fontSize: { default: "0.83rem", [breakpoints.mobile]: "0.7rem" },
        fontWeight: 400,
    },
    hero: {
        position: "absolute",
        zIndex: 2,
        right: {
            default: "max(8%, calc((100% - 1300px) / 2))",
            [breakpoints.mobile]: "6%",
        },
        left: { default: null, [breakpoints.mobile]: "6%" },
        bottom: { default: "5%", [breakpoints.mobile]: "4%" },
    },
    section: {
        marginTop: "auto",
        paddingTop: "clamp(3rem, 9vh, 7rem)",
        paddingBottom: "2rem",
        flexWrap: { default: "nowrap", [breakpoints.mobile]: "wrap" },
    },
    imprintLink: {
        paddingTop: "0.25rem",
        paddingBottom: "0.25rem",
        paddingLeft: "0.1rem",
        paddingRight: "0.1rem",
        whiteSpace: "nowrap",
    },
    desktopImprintLink: {
        display: {
            default: "inline-block",
            [breakpoints.mobile]: "none",
        },
        marginInlineEnd: "auto",
    },
    mobileImprintLink: {
        display: {
            default: "none",
            [breakpoints.mobile]: "inline-block",
        },
        flexBasis: "100%",
    },
});

function ImprintLink({ desktop = false }: { desktop?: boolean }) {
    return (
        <SecondaryLink
            {...stylex.props(
                styles.imprintLink,
                desktop ? styles.desktopImprintLink : styles.mobileImprintLink,
            )}
            href="/impressum"
            data-vike="false"
        >
            imprint
        </SecondaryLink>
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
            <NavigationLink
                href="#abilities"
                aria-current={active === "abilities" ? "location" : undefined}
            >
                abilities
            </NavigationLink>
            <NavigationLink
                href="#works"
                aria-current={active === "works" ? "location" : undefined}
            >
                works
            </NavigationLink>
            <NavigationLink
                href="#contact"
                aria-current={active === "contact" ? "location" : undefined}
            >
                contact me
            </NavigationLink>
            {active === "contact" && <ImprintLink />}
        </nav>
    );
}
