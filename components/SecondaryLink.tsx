import * as stylex from "@stylexjs/stylex";
import type { ComponentPropsWithRef } from "react";

const styles = stylex.create({
    link: {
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
});

export default function SecondaryLink({
    className,
    ...props
}: ComponentPropsWithRef<"a">) {
    const classes = [stylex.props(styles.link).className, className]
        .filter(Boolean)
        .join(" ");
    return <a {...props} className={classes} />;
}
