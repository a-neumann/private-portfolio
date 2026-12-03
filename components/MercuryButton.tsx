import * as stylex from "@stylexjs/stylex";
import type { ComponentPropsWithRef } from "react";
import { colors } from "../pages/index/colors.stylex";
import MercuryButtonFill from "./MercuryButtonFill";

const styles = stylex.create({
    button: {
        display: "inline-block",
        textDecoration: "none",
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        backgroundColor: "transparent",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: {
            default: colors.borderSection,
            ":hover": "#b4c2c5",
            ":focus-visible": "#b4c2c5",
        },
        color: {
            default: colors.textOnSection,
            ":hover": colors.textOnPageStrong,
            ":focus-visible": colors.textOnPageStrong,
        },
        transition: "border-color 180ms ease, color 180ms ease",
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
        fontSize: "0.84rem",
        fontWeight: 400,
        paddingTop: "1rem",
        paddingRight: "1.25rem",
        paddingBottom: "1rem",
        paddingLeft: "1.25rem",
        marginTop: "2rem",
    },
    text: {
        position: "relative",
        zIndex: 1,
        color: colors.textOnSectionStrong,
        mixBlendMode: "difference",
    },
});

type Props =
    | ({ as: "a" } & ComponentPropsWithRef<"a">)
    | ({ as?: "button" } & ComponentPropsWithRef<"button">);

export default function MercuryButton(props: Props) {
    const { children, className } = props;
    const classes = [
        stylex.props(styles.button, stylex.defaultMarker()).className,
        className,
    ]
        .filter(Boolean)
        .join(" ");
    const content = (
        <>
            <MercuryButtonFill />
            <span {...stylex.props(styles.text)}>{children}</span>
        </>
    );

    if (props.as === "a") {
        const { as, children, className, ...anchorProps } = props;
        return (
            <a {...anchorProps} className={classes}>
                {content}
            </a>
        );
    }

    const {
        as,
        children: buttonChildren,
        className: buttonClassName,
        ...buttonProps
    } = props;
    return (
        <button {...buttonProps} className={classes}>
            {content}
        </button>
    );
}
