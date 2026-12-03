import * as stylex from "@stylexjs/stylex";
import {
    Component,
    lazy,
    Suspense,
    type ReactNode,
    type RefObject,
    useState,
} from "react";
import { useMediaQuery } from "usehooks-ts";
import MercurySceneLoader from "./MercurySceneLoader";

const MercuryScene = lazy(() => import("./MercuryScene"));

const styles = stylex.create({
    poster: {
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
    },
    image: {
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "contain",
    },
});

function MercuryPoster() {
    return (
        <picture {...stylex.props(styles.poster)} aria-hidden="true">
            <source
                media="(aspect-ratio < 4/5)"
                srcSet="/mercury/portrait.webp"
            />
            <img
                {...stylex.props(styles.image)}
                src="/mercury/landscape.webp"
                alt=""
            />
        </picture>
    );
}

class MercurySceneBoundary extends Component<
    { children: ReactNode },
    { failed: boolean }
> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        return this.state.failed ? null : this.props.children;
    }
}

export default function MercuryHero({
    intro,
}: {
    intro: RefObject<HTMLParagraphElement | null>;
}) {
    const [usePoster, setUsePoster] = useState(false);
    const capture =
        import.meta.env.DEV &&
        new URLSearchParams(location.search).has("mercury-capture");
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
    const touchDevice = useMediaQuery("(pointer: coarse)");
    const { cpuPerformance, deviceMemory, hardwareConcurrency } =
        navigator as Navigator & {
            cpuPerformance?: number;
            deviceMemory?: number;
        };
    // Privacy browsers can mask desktop memory and CPU counts. Only use these
    // hints for touch devices; let desktop browsers attempt WebGL.
    const lowMemory =
        touchDevice && deviceMemory !== undefined && deviceMemory <= 2;
    const lowCpu =
        touchDevice &&
        (cpuPerformance === 1 ||
            (!cpuPerformance &&
                hardwareConcurrency > 0 &&
                hardwareConcurrency <= 4));
    const reducedDetail =
        touchDevice &&
        ((deviceMemory !== undefined && deviceMemory <= 4) ||
            cpuPerformance === 2 ||
            (!cpuPerformance && deviceMemory === undefined));

    if (!capture && (lowMemory || lowCpu || reducedMotion || usePoster)) {
        return <MercuryPoster />;
    }

    return (
        <>
            <MercurySceneBoundary>
                <Suspense fallback={null}>
                    <MercuryScene
                        intro={intro}
                        capture={capture}
                        reducedDetail={!capture && reducedDetail}
                        monitorFrames={!capture && touchDevice}
                        onFallback={() => setUsePoster(true)}
                    />
                </Suspense>
            </MercurySceneBoundary>
            {!capture && <MercurySceneLoader />}
        </>
    );
}
