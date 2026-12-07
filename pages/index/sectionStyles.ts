import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";
import { breakpoints } from "../breakpoints.stylex";

export const sectionStyles = stylex.create({
    printSection: {
        "@media print": {
            minHeight: 0,
            marginBottom: "5mm",
            padding: 0,
            backgroundColor: "transparent",
            color: "inherit",
            scrollSnapAlign: "none",
        },
    },
    printInner: { "@media print": { display: "block", minHeight: 0 } },
    printTitle: {
        "@media print": {
            display: "block",
            width: "auto",
            marginBottom: "2.5mm",
            color: "#222",
            fontSize: "18pt",
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            breakAfter: "avoid",
        },
    },
    printOnly: { display: { default: "none", "@media print": "revert" } },
    screenOnly: { display: { default: null, "@media print": "none" } },
    visuallyHidden: {
        position: "absolute",
        width: 1,
        height: 1,
        padding: 0,
        margin: -1,
        overflow: "hidden",
        clip: "rect(0, 0, 0, 0)",
        whiteSpace: "nowrap",
        borderWidth: 0,
    },
    contentSection: {
        backgroundColor: colors.surfaceSection,
        minHeight: "100dvh",
        padding: {
            default: "clamp(3.5rem, 7vw, 5.5rem) 8% 3rem",
            [breakpoints.mobile]: "3rem 6% 2rem",
        },
        scrollSnapAlign: "start",
        scrollSnapStop: "normal",
    },
    sectionInner: {
        maxWidth: 1300,
        minHeight: {
            default: "calc(100dvh - clamp(3.5rem, 7vw, 5.5rem) - 3rem)",
            [breakpoints.mobile]: "calc(100dvh - 5rem)",
        },
        margin: "auto",
        display: "flex",
        flexDirection: "column",
    },
    sectionTitle: {
        fontFamily: "Switzer, sans-serif",
        fontWeight: 300,
        fontSize: "clamp(1.5rem, 2.5vw, 2rem)",
        lineHeight: 1.15,
        display: "inline-block",
        alignSelf: "flex-start",
        width: "max-content",
        maxWidth: "100%",
        marginTop: 0,
        marginRight: 0,
        marginBottom: {
            default: "3rem",
            [breakpoints.mobile]: "2.4rem",
        },
        marginLeft: 0,
        color: colors.textOnSectionStrong,
        letterSpacing: "0em",
    },
    sectionBar: {
        margin: 0,
        color: colors.textOnSectionStrong,
        fontFamily: "Switzer, sans-serif",
        fontSize: "1.25rem",
        fontWeight: 300,
    },
});
