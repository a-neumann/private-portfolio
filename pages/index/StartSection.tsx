import * as stylex from "@stylexjs/stylex";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useMediaQuery } from "usehooks-ts";
import { ClientOnly } from "vike-react/ClientOnly";
import createMercurySettings from "../../components/main-animation/createMercurySettings";
import { colors } from "./colors.stylex";
import MercuryScene from "./MercuryScene";
import MercurySceneLoader from "./MercurySceneLoader";
import SectionNav from "./SectionNav";

const DevControls = import.meta.env.DEV
    ? lazy(() => import("../../components/main-animation/MercuryDevControls"))
    : null;

const phrases = [
    "with intent",
    "with reason",
    "with persistence",
    "with spirit",
] as const;
type PhraseAnimation = {
    index: number;
    length: number;
    phase: "hold" | "delete" | "pause" | "type";
};

const phaseDelay = { hold: 4000, delete: 38, pause: 800, type: 58 };

const styles = stylex.create({
    hero: {
        height: "100dvh",
        position: "relative",
        overflow: "hidden",
        backgroundColor: colors.cream,
        color: colors.ink,
        scrollSnapAlign: "start",
        scrollSnapStop: "normal",
    },
    content: {
        position: "absolute",
        zIndex: 1,
        left: {
            default: "max(9%, calc((100% - 1300px) / 2))",
            "@media (max-width: 700px)": "6%",
        },
        right: { default: null, "@media (max-width: 700px)": "6%" },
        top: { default: "11%", "@media (max-width: 700px)": "10%" },
        userSelect: "text",
    },
    heading: {
        fontFamily: "Switzer, sans-serif",
        fontWeight: 300,
        fontSize: {
            default: "clamp(3.2rem, 5.4vw, 6.5rem)",
            "@media (max-width: 700px)": "clamp(3rem, 10vw, 5rem)",
        },
        letterSpacing: "-0.015em",
        lineHeight: 1.33,
        marginTop: 0,
        marginRight: 0,
        marginBottom: {
            default: "2.6rem",
            "@media (max-width: 700px)": "1.6rem",
        },
        marginLeft: 0,
    },
    headingStrong: {
        fontWeight: 300,
        fontStyle: "italic",
        backgroundColor: colors.accent,
        paddingLeft: "0.05em",
        paddingRight: "0.02em",
    },
    intro: {
        maxWidth: { default: null, "@media (max-width: 700px)": "40ch" },
        overflowWrap: "anywhere",
        fontSize: {
            default: "clamp(0.66rem, 1.1vw, 0.92rem)",
            "@media (max-width: 700px)": "0.68rem",
        },
        fontWeight: 400,
        lineHeight: { default: 1.9, "@media (max-width: 700px)": 1.65 },
        margin: 0,
    },
    introBreak: {
        display: "inline",
    },
    mark: {
        backgroundColor: colors.accent,
        color: colors.ink,
        paddingLeft: "0.15em",
        paddingRight: "0.15em",
    },
    phrase: { display: "inline-block", minWidth: "16ch", whiteSpace: "nowrap" },
    caret: {
        display: "inline-block",
        width: 1,
        height: "0.85em",
        marginLeft: "0.05em",
        backgroundColor: colors.ink,
        verticalAlign: "-0.1em",
    },
});

function HeroPhrase() {
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", {
        initializeWithValue: false,
    });
    const [animation, setAnimation] = useState<PhraseAnimation>({
        index: 0,
        length: phrases[0].length,
        phase: "hold",
    });

    useEffect(() => {
        if (reducedMotion) return;

        const timeout = window.setTimeout(() => {
            setAnimation((current) => {
                if (current.phase === "hold") {
                    return { ...current, phase: "delete" };
                }
                if (current.phase === "delete") {
                    if (current.length > 1) {
                        return { ...current, length: current.length - 1 };
                    }
                    return {
                        index: (current.index + 1) % phrases.length,
                        length: 0,
                        phase: "pause",
                    };
                }
                if (current.phase === "pause") {
                    return { ...current, length: 1, phase: "type" };
                }

                const length = current.length + 1;
                return {
                    ...current,
                    length,
                    phase:
                        length === phrases[current.index].length
                            ? "hold"
                            : "type",
                };
            });
        }, phaseDelay[animation.phase]);

        return () => window.clearTimeout(timeout);
    }, [animation, reducedMotion]);

    const text = reducedMotion
        ? phrases[0]
        : phrases[animation.index].slice(0, animation.length);

    return (
        <span {...stylex.props(styles.phrase)}>
            <mark {...stylex.props(styles.mark)}>
                {text}
                {!reducedMotion && animation.phase !== "hold" && (
                    <span {...stylex.props(styles.caret)} aria-hidden="true" />
                )}
            </mark>
        </span>
    );
}

export default function StartSection() {
    const [settings, setSettings] = useState(createMercurySettings);
    const [sceneReady, setSceneReady] = useState(false);
    const intro = useRef<HTMLParagraphElement>(null);

    return (
        <section
            {...stylex.props(styles.hero)}
            id="start"
            aria-labelledby="hero-title"
        >
            <ClientOnly>
                <MercuryScene
                    settings={settings}
                    intro={intro}
                    onReady={() => setSceneReady(true)}
                />
            </ClientOnly>
            <MercurySceneLoader ready={sceneReady} />
            <div {...stylex.props(styles.content)}>
                <h1 {...stylex.props(styles.heading)} id="hero-title">
                    Hi, my name
                    <br />
                    is{" "}
                    <strong {...stylex.props(styles.headingStrong)}>
                        Andy
                    </strong>
                </h1>
                <p ref={intro} {...stylex.props(styles.intro)}>
                    I'm a product_engineer, fullstack_developer,
                    digital_alchemist.
                    <br {...stylex.props(styles.introBreak)} />
                    Let's build something <HeroPhrase />
                </p>
            </div>
            <SectionNav />
            <ClientOnly>
                <Suspense fallback={null}>
                    {DevControls && (
                        <DevControls
                            settings={settings}
                            onChange={setSettings}
                        />
                    )}
                </Suspense>
            </ClientOnly>
        </section>
    );
}
