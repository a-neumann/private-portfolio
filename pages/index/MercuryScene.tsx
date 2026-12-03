import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as stylex from "@stylexjs/stylex";
import {
    Suspense,
    lazy,
    useEffect,
    useRef,
    useState,
    type RefObject,
} from "react";
import { ACESFilmicToneMapping } from "three";
import MercuryCodeOverlay, {
    type MercuryCodeAnchor,
} from "../../components/main-animation/MercuryCodeOverlay";
import MercuryEnvironment from "../../components/main-animation/MercuryEnvironment";
import MercuryFlow from "../../components/main-animation/MercuryFlow";
import { MERCURY_BACKGROUND } from "../../components/main-animation/mercuryShaders";
import createMercurySettings, {
    MERCURY_MOBILE_RESOLUTION,
} from "../../components/main-animation/createMercurySettings";
import { useMediaQuery } from "usehooks-ts";
import colorPalette from "./colorPalette";
import { colors } from "./colors.stylex";

const DevStats = import.meta.env.DEV
    ? lazy(async () => {
          const { Stats } = await import("@react-three/drei");
          return { default: Stats };
      })
    : null;
const DevControls = import.meta.env.DEV
    ? lazy(() => import("../../components/main-animation/MercuryDevControls"))
    : null;

const styles = stylex.create({
    scene: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 1,
        opacity: 1,
        transitionProperty: "opacity",
        transitionDuration: {
            default: "420ms",
            "@media (prefers-reduced-motion: reduce)": "0ms",
        },
        "::after": {
            content: '""',
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            backgroundImage: `radial-gradient(ellipse at 50% 45%, transparent 45%, ${colors.surfaceContrast} 100%)`,
            opacity: 0.25,
        },
    },
    loading: { opacity: 0 },
    canvas: { display: "block" },
});

function CameraZoom({ zoom }: { zoom: number }) {
    const camera = useThree((state) => state.camera);
    useEffect(() => {
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
    }, [camera, zoom]);
    return null;
}

function MercuryFrameMonitor({ onSlow }: { onSlow: () => void }) {
    const sample = useRef({ seconds: 0, frames: 0, slowWindows: 0 });

    useFrame(({ gl }, delta) => {
        const stats = sample.current;
        if (document.hidden) {
            stats.seconds = stats.frames = stats.slowWindows = 0;
            return;
        }
        stats.seconds += Math.min(delta, 2);
        stats.frames += 1;
        if (stats.seconds < 2) return;

        const { top, bottom } = gl.domElement.getBoundingClientRect();
        const visible = bottom > 0 && top < window.innerHeight;
        stats.slowWindows =
            visible && stats.frames / stats.seconds < 24
                ? stats.slowWindows + 1
                : 0;
        stats.seconds = stats.frames = 0;
        if (stats.slowWindows === 2) onSlow();
    });

    return null;
}

export default function MercuryScene({
    intro,
    capture,
    reducedDetail,
    monitorFrames,
    onFallback,
}: {
    intro: RefObject<HTMLParagraphElement | null>;
    capture: boolean;
    reducedDetail: boolean;
    monitorFrames: boolean;
    onFallback: () => void;
}) {
    const codeAnchor = useRef<MercuryCodeAnchor | null>(null);
    const [settings, setSettings] = useState(createMercurySettings);
    const [ready, setReady] = useState(false);
    const [started, setStarted] = useState(false);
    const captureLoading =
        capture && new URLSearchParams(location.search).has("mercury-loading");
    const smallPortrait = useMediaQuery(
        "(max-width: 700px) and (orientation: portrait)",
    );
    const shadowMapSize = reducedDetail ? 512 : 1024;

    useEffect(() => {
        if (capture || ready) return;
        const startupTimeout = window.setTimeout(onFallback, 10_000);
        return () => window.clearTimeout(startupTimeout);
    }, [capture, onFallback, ready]);

    return (
        <>
            <div
                {...stylex.props(
                    styles.scene,
                    !capture && !ready && styles.loading,
                )}
                aria-hidden="true"
                onTransitionEnd={(event) => {
                    if (
                        event.target === event.currentTarget &&
                        event.propertyName === "opacity" &&
                        ready
                    ) {
                        setStarted(true);
                    }
                }}
                data-mercury-ready={capture && ready ? "" : undefined}
            >
                <Canvas
                    className={stylex.props(styles.canvas).className}
                    shadows="percentage"
                    orthographic
                    camera={{
                        position: [0, 0, 20],
                        zoom: settings.zoom,
                        near: 0.1,
                        far: 100,
                    }}
                    dpr={[1, reducedDetail ? 1.5 : 2]}
                    gl={{
                        alpha: true,
                        antialias: true,
                        toneMapping: ACESFilmicToneMapping,
                        preserveDrawingBuffer: capture,
                        failIfMajorPerformanceCaveat: !capture,
                    }}
                >
                    {!capture && (
                        <color
                            attach="background"
                            args={[MERCURY_BACKGROUND]}
                        />
                    )}
                    {!capture && DevStats && (
                        <Suspense fallback={null}>
                            <DevStats />
                        </Suspense>
                    )}
                    <ambientLight color={MERCURY_BACKGROUND} intensity={0.5} />
                    <directionalLight
                        position={[-5, 7, 3]}
                        color={colorPalette.mercuryLightKey}
                        intensity={settings.lightIntensity}
                        castShadow
                        shadow-mapSize={[shadowMapSize, shadowMapSize]}
                        shadow-camera-left={-9}
                        shadow-camera-right={9}
                        shadow-camera-top={9}
                        shadow-camera-bottom={-9}
                        shadow-camera-near={0.5}
                        shadow-camera-far={40}
                        shadow-normalBias={0.025}
                    />
                    <Suspense fallback={null}>
                        <MercuryEnvironment reducedDetail={reducedDetail} />
                        <MercuryFlow
                            onReady={() => setReady(true)}
                            codeAnchor={capture ? undefined : codeAnchor}
                            sections={settings}
                            blockDensity={
                                (capture ? !captureLoading : started)
                                    ? settings.blockDensity
                                    : 0
                            }
                            blockLife={settings.blockLife}
                            flowSpeed={settings.flowSpeed}
                            waveAmp={settings.waveAmp}
                            pullWobble={settings.pullWobble}
                            pullRadius={settings.pullRadius}
                            pullStretch={settings.pullStretch}
                            pointerResetSpeed={settings.pointerResetSpeed}
                            blockBevel={settings.blockBevel}
                            twist={settings.twist}
                            resolution={
                                smallPortrait
                                    ? MERCURY_MOBILE_RESOLUTION
                                    : settings.resolution *
                                      (reducedDetail ? 0.75 : 1)
                            }
                            wireframe={settings.wireframe}
                            shadowOpacity={settings.shadowOpacity}
                            shadowSoftness={settings.shadowSoftness}
                            shadowSpacing={settings.shadowSpacing}
                            shadowOffset={settings.shadowOffset}
                            dissolveStrength={settings.dissolveStrength}
                            dissolveSize={settings.dissolveSize}
                        />
                    </Suspense>
                    <CameraZoom zoom={settings.zoom} />
                    {ready && monitorFrames && (
                        <MercuryFrameMonitor onSlow={onFallback} />
                    )}
                </Canvas>
                {!capture && (
                    <MercuryCodeOverlay
                        anchor={codeAnchor}
                        clearAbove={intro}
                        columns={settings.codeColumns}
                        scale={settings.codeScale}
                        speed={settings.codeSpeed}
                        hold={settings.codeHold}
                        fade={settings.codeFade}
                        gap={settings.codeGap}
                    />
                )}
            </div>
            {!capture && DevControls && (
                <Suspense fallback={null}>
                    <DevControls settings={settings} onChange={setSettings} />
                </Suspense>
            )}
        </>
    );
}
