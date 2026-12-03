import * as stylex from "@stylexjs/stylex";

const reveal = stylex.keyframes({
    from: {
        opacity: 0,
    },
    to: {
        opacity: 1,
    },
});

const styles = stylex.create({
    cover: {
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        opacity: 1,
        visibility: "visible",
    },
    image: {
        display: "block",
        position: {
            default: "static",
            "@media (max-aspect-ratio: 4/5)": "absolute",
        },
        left: { default: null, "@media (max-aspect-ratio: 4/5)": "50%" },
        top: { default: null, "@media (max-aspect-ratio: 4/5)": "50%" },
        width: {
            default: "100%",
            "@media (max-aspect-ratio: 4/5)": "min(100vw, 66.6667dvh)",
        },
        height: { default: "100%", "@media (max-aspect-ratio: 4/5)": "auto" },
        transform: {
            default: "none",
            "@media (max-aspect-ratio: 4/5)": "translate(-50%, -50%)",
        },
        objectFit: "contain",
        animationName: {
            default: reveal,
            "@media (prefers-reduced-motion: reduce)": "none",
        },
        animationDuration: "500ms",
        animationTimingFunction: "ease-out",
        animationFillMode: "both",
    },
});

export default function MercurySceneLoader() {
    return (
        <picture {...stylex.props(styles.cover)} aria-hidden="true">
            <source
                media="(aspect-ratio < 4/5)"
                srcSet="/mercury/portrait-loading.webp"
            />
            <img
                {...stylex.props(styles.image)}
                src="/mercury/landscape-loading.webp"
                alt=""
            />
        </picture>
    );
}
