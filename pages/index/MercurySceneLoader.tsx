import * as stylex from "@stylexjs/stylex";
import { useMediaQuery } from "usehooks-ts";
import { colors } from "./colors.stylex";
import colorPalette from "./colorPalette";

const styles = stylex.create({
    cover: {
        position: "absolute",
        inset: 0,
        zIndex: 0,
        overflow: "hidden",
        pointerEvents: "none",
        backgroundColor: colors.surfacePage,
        opacity: 1,
        transitionProperty: "opacity, visibility",
        transitionDuration: "420ms",
        visibility: "visible",
    },
    ready: {
        opacity: 0,
        visibility: "hidden",
    },
    dots: {
        position: "absolute",
        left: { default: "60%", "@media (max-width: 700px)": "50%" },
        top: { default: "52%", "@media (max-width: 700px)": "59%" },
        width: {
            default: "min(62vw, 650px)",
            "@media (max-width: 700px)": "min(86vw, 430px)",
        },
        height: "auto",
        transform: "translate(-50%, -50%)",
    },
});

export default function MercurySceneLoader({ ready }: { ready: boolean }) {
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", {
        initializeWithValue: false,
    });

    return (
        <div
            {...stylex.props(styles.cover, ready && styles.ready)}
            aria-hidden="true"
        >
            <svg {...stylex.props(styles.dots)} viewBox="0 0 600 600">
                <defs>
                    <pattern
                        id="mercury-loader-dots"
                        width="7"
                        height="7"
                        patternUnits="userSpaceOnUse"
                    >
                        <circle
                            cx="6"
                            cy="6"
                            r="1.1"
                            fill={colorPalette.mercuryShadow}
                        />
                    </pattern>
                    <radialGradient
                        id="mercury-loader-radius"
                        cx="300"
                        cy="300"
                        r={reducedMotion ? 170 : 3}
                        gradientUnits="userSpaceOnUse"
                    >
                        {!reducedMotion && (
                            <animate
                                attributeName="r"
                                values="3;280;3"
                                dur="4.8s"
                                calcMode="spline"
                                keyTimes="0;0.5;1"
                                keySplines="0.45 0 0.2 1;0.45 0 0.2 1"
                                repeatCount="indefinite"
                            />
                        )}
                        <stop offset="0" stopColor="#fff" stopOpacity="0.65" />
                        <stop
                            offset="0.55"
                            stopColor="#fff"
                            stopOpacity="0.5"
                        />
                        <stop offset="1" stopColor="#fff" stopOpacity="0" />
                    </radialGradient>
                    <mask
                        id="mercury-loader-mask"
                        x="0"
                        y="0"
                        width="600"
                        height="600"
                        maskUnits="userSpaceOnUse"
                    >
                        <rect
                            width="600"
                            height="600"
                            fill="url(#mercury-loader-radius)"
                        />
                    </mask>
                </defs>
                <rect
                    width="600"
                    height="600"
                    fill="url(#mercury-loader-dots)"
                    mask="url(#mercury-loader-mask)"
                />
            </svg>
        </div>
    );
}
