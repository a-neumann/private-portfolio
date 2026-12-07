import { printPage, printConditions } from "./printPage.stylex";
import * as stylex from "@stylexjs/stylex";
import { useRef, useState } from "react";
import { colors } from "./colors.stylex";
import { breakpoints } from "../breakpoints.stylex";

export type WorkImage = {
    src: string;
    src2x: string;
    expandedSrc: string;
    alt: string;
    placeholder: string;
};

const expand = stylex.keyframes({
    from: { opacity: 0, transform: "scale(0.96)" },
    to: { opacity: 1, transform: "scale(1)" },
});

const fadeOut = stylex.keyframes({
    from: { opacity: 1 },
    to: { opacity: 0 },
});

const styles = stylex.create({
    frame: {
        "@media print": {
            display: {
                default: "block",
                [stylex.when.ancestor(`:${printConditions.cv}`, printPage)]:
                    "none",
            },
            width: "fit-content",
            maxWidth: "100%",
            height: "32mm",
            marginBlock: "2mm",
            backgroundColor: "transparent",
        },

        display: "block",
        width: "100%",
        height: "clamp(120px, 18vw, 185px)",
        marginTop: "0.9rem",
        padding: 0,
        borderWidth: 0,
        cursor: "zoom-in",
        backgroundColor: colors.surfacePreviewPlaceholder,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "contain",
    },
    preview: {
        "@media print": { width: "auto", maxWidth: "100%" },

        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "contain",
    },
    dialog: {
        "@media print": { display: "none" },

        inset: 0,
        width: "100%",
        height: "100dvh",
        maxWidth: "none",
        maxHeight: "none",
        margin: 0,
        padding: 0,
        borderWidth: 0,
        overflow: "hidden",
        backgroundColor: {
            default: "transparent",
            "::backdrop": "rgba(12, 14, 18, 0.62)",
        },
        backdropFilter: { default: "none", "::backdrop": "blur(5px)" },
    },
    closing: {
        animationName: { default: fadeOut, "::backdrop": fadeOut },
        animationDuration: { default: "180ms", "::backdrop": "180ms" },
        animationTimingFunction: {
            default: "ease-out",
            "::backdrop": "ease-out",
        },
        animationFillMode: { default: "forwards", "::backdrop": "forwards" },
    },
    close: {
        display: "grid",
        placeItems: "center",
        width: "100%",
        height: "100%",
        padding: 0,
        borderWidth: 0,
        backgroundColor: "transparent",
        cursor: "zoom-out",
        outlineOffset: "-4px",
    },
    expanded: {
        display: "block",
        width: {
            default: "min(86vw, 1100px)",
            [breakpoints.mobile]: "100%",
        },
        height: { default: "82dvh", [breakpoints.mobile]: "100%" },
        objectFit: "contain",
        animationName: {
            default: expand,
            "@media (prefers-reduced-motion: reduce)": "none",
        },
        animationDuration: "220ms",
        animationTimingFunction: "ease-out",
    },
});

export default function WorkPreview({ image }: { image: WorkImage }) {
    const [loading, setLoading] = useState(true);
    const [dialogState, setDialogState] = useState<
        "closed" | "open" | "closing"
    >("closed");
    const dialog = useRef<HTMLDialogElement>(null);

    function closePreview() {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            dialog.current?.close();
            return;
        }

        setDialogState("closing");
    }

    return (
        <>
            <button
                {...stylex.props(styles.frame)}
                type="button"
                aria-label={`Expand image: ${image.alt}`}
                aria-haspopup="dialog"
                style={
                    loading
                        ? { backgroundImage: `url("${image.placeholder}")` }
                        : undefined
                }
                onClick={() => {
                    dialog.current?.showModal();
                    setDialogState("open");
                }}
            >
                <img
                    {...stylex.props(styles.preview)}
                    src={image.src}
                    srcSet={`${image.src2x} 2x`}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    ref={(element) => {
                        if (loading && element?.complete) setLoading(false);
                    }}
                    onLoad={() => setLoading(false)}
                    onError={() => setLoading(false)}
                />
            </button>
            <dialog
                {...stylex.props(
                    styles.dialog,
                    dialogState === "closing" && styles.closing,
                )}
                ref={dialog}
                aria-label={image.alt}
                onCancel={(event) => {
                    event.preventDefault();
                    closePreview();
                }}
                onAnimationEnd={(event) => {
                    if (
                        dialogState === "closing" &&
                        event.target === event.currentTarget &&
                        !event.nativeEvent.pseudoElement
                    ) {
                        event.currentTarget.close();
                    }
                }}
                onClose={() => {
                    if (!dialog.current?.open) setDialogState("closed");
                }}
            >
                <button
                    {...stylex.props(styles.close)}
                    type="button"
                    aria-label="Close image"
                    onClick={closePreview}
                >
                    {dialogState !== "closed" && (
                        <img
                            {...stylex.props(styles.expanded)}
                            src={image.expandedSrc}
                            alt={image.alt}
                        />
                    )}
                </button>
            </dialog>
        </>
    );
}
