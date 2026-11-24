import * as stylex from "@stylexjs/stylex";

const columns = 12;
const rows = 4;
const fillDurationMs = 380;

const mercury =
    "radial-gradient(ellipse at 42% -55%, #ffffff 0%, transparent 54%), linear-gradient(105deg, #78868c 0%, #f8fbf8 17%, #b4c2c5 31%, #f2f7f4 44%, #91a4ab 58%, #fafcf8 72%, #a7b6bc 86%, #edf2ef 100%)";

const styles = stylex.create({
    fill: {
        position: "absolute",
        inset: 0,
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        overflow: "hidden",
        pointerEvents: "none",
    },
    cell: {
        minWidth: 0,
        minHeight: 0,
        backgroundImage: mercury,
        backgroundSize: `${columns * 100}% ${rows * 100}%`,
        opacity: {
            default: 0,
            [stylex.when.ancestor(":hover")]: 1,
            [stylex.when.ancestor(":focus-visible")]: 1,
        },
        transitionProperty: "opacity",
        transitionTimingFunction: "ease-out",
        transitionDuration: {
            default: "110ms",
            [stylex.when.ancestor(":hover")]: "0ms",
            [stylex.when.ancestor(":focus-visible")]: "0ms",
        },
        transitionDelay: {
            default: "var(--exit-delay)",
            [stylex.when.ancestor(":hover")]: "var(--enter-delay)",
            [stylex.when.ancestor(":focus-visible")]: "0ms",
        },
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
            transitionDelay: "0ms",
        },
    },
    wave: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: "-15%",
        width: "160%",
        backgroundImage: mercury,
        backgroundSize: "165% 100%",
        backgroundPosition: {
            default: "0% 50%",
            [stylex.when.ancestor(":hover")]: "100% 50%",
            [stylex.when.ancestor(":focus-visible")]: "100% 50%",
        },
        maskImage:
            "linear-gradient(90deg, #000 0 70%, transparent 70%), radial-gradient(ellipse 11% 83% at 73% 18%, #000 98%, transparent 100%), radial-gradient(ellipse 13% 74% at 76% 84%, #000 98%, transparent 100%)",
        pointerEvents: "none",
        transform: {
            default: "translateX(-100%)",
            [stylex.when.ancestor(":hover")]: "translateX(0)",
            [stylex.when.ancestor(":focus-visible")]: "translateX(0)",
        },
        opacity: {
            default: 0,
            [stylex.when.ancestor(":hover")]: 1,
            [stylex.when.ancestor(":focus-visible")]: 1,
        },
        transition: {
            default: "none",
            [stylex.when.ancestor(":hover")]:
                `transform ${fillDurationMs}ms cubic-bezier(0.35, 0.05, 0.2, 1), background-position ${Math.round(fillDurationMs * 1.6)}ms ease-out`,
            [stylex.when.ancestor(":focus-visible")]: "none",
        },
        "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
        },
    },
});

export default function MercuryButtonFill() {
    return (
        <span {...stylex.props(styles.fill)} aria-hidden="true">
            {Array.from({ length: columns * rows }, (_, index) => {
                const column = index % columns;
                const row = Math.floor(index / columns);
                const seed = Math.imul(index + 1, 0x9e3779b1);
                const hash = Math.imul(seed ^ (seed >>> 16), 0x85ebca6b) >>> 0;

                return (
                    <span
                        {...stylex.props(styles.cell)}
                        key={index}
                        style={
                            {
                                backgroundPosition: `${(column / (columns - 1)) * 100}% ${(row / (rows - 1)) * 100}%`,
                                "--enter-delay": `${fillDurationMs}ms`,
                                "--exit-delay": `${hash % 240}ms`,
                            } as React.CSSProperties
                        }
                    />
                );
            })}
            <span {...stylex.props(styles.wave)} />
        </span>
    );
}
