import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";

export const sectionStyles = stylex.create({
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
        backgroundColor: colors.dark,
        minHeight: "100dvh",
        padding: {
            default: "clamp(3.5rem, 7vw, 5.5rem) 8% 3rem",
            "@media (max-width: 700px)": "3rem 6% 2rem",
        },
        scrollSnapAlign: "start",
        scrollSnapStop: "normal",
    },
    sectionInner: {
        maxWidth: 1300,
        minHeight: {
            default: "calc(100dvh - clamp(3.5rem, 7vw, 5.5rem) - 3rem)",
            "@media (max-width: 700px)": "calc(100dvh - 5rem)",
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
            "@media (max-width: 700px)": "2.4rem",
        },
        marginLeft: 0,
        color: colors.cream,
        letterSpacing: "0em",
    },
    sectionBar: {
        margin: 0,
        paddingTop: "0.25rem",
        paddingBottom: "0.25rem",
        paddingLeft: "0.15rem",
        paddingRight: "0.15rem",
        color: colors.darkTextSoft,
        backgroundColor: colors.darkRaised,
        fontSize: "0.85rem",
        fontWeight: 400,
    },
});
