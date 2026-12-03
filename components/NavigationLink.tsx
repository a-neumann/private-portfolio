import * as stylex from "@stylexjs/stylex";
import type { ComponentPropsWithRef } from "react";
import { colors } from "../pages/index/colors.stylex";

const styles = stylex.create({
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

export default function NavigationLink({
    children,
    className,
    ...props
}: ComponentPropsWithRef<"a">) {
    const classes = [
        stylex.props(styles.link, stylex.defaultMarker()).className,
        className,
    ]
        .filter(Boolean)
        .join(" ");
    return (
        <a {...props} className={classes}>
            <span {...stylex.props(styles.fill)} aria-hidden="true" />
            <span
                {...stylex.props(
                    styles.linkText,
                    props["aria-current"] === "location" && styles.linkActive,
                )}
            >
                {children}
            </span>
        </a>
    );
}
