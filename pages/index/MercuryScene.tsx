import { Canvas, useThree } from "@react-three/fiber";
import * as stylex from "@stylexjs/stylex";
import { Suspense, lazy, useEffect, useRef, type RefObject } from "react";
import { ACESFilmicToneMapping } from "three";
import MercuryCodeOverlay, {
    type MercuryCodeAnchor,
} from "../../components/main-animation/MercuryCodeOverlay";
import MercuryEnvironment from "../../components/main-animation/MercuryEnvironment";
import MercuryFlow from "../../components/main-animation/MercuryFlow";
import { MERCURY_BACKGROUND } from "../../components/main-animation/mercuryShaders";
import type { MercurySettings } from "../../components/main-animation/createMercurySettings";

const DevStats = import.meta.env.DEV
    ? lazy(async () => {
          const { Stats } = await import("@react-three/drei");
          return { default: Stats };
      })
    : null;

const styles = stylex.create({
    scene: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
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

export default function MercuryScene({
    settings,
    intro,
    onReady,
}: {
    settings: MercurySettings;
    intro: RefObject<HTMLParagraphElement | null>;
    onReady: () => void;
}) {
    const codeAnchor = useRef<MercuryCodeAnchor | null>(null);

    return (
        <div {...stylex.props(styles.scene)} aria-hidden="true">
            <Canvas
                className={stylex.props(styles.canvas).className}
                shadows="percentage"
                orthographic
                camera={{ position: [0, 0, 20], zoom: 70, near: 0.1, far: 100 }}
                dpr={[1, 2]}
                gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
            >
                <color attach="background" args={[MERCURY_BACKGROUND]} />
                <Suspense fallback={null}>{DevStats && <DevStats />}</Suspense>
                <ambientLight color={MERCURY_BACKGROUND} intensity={0.5} />
                <directionalLight
                    position={[-5, 7, 3]}
                    color="#fff8ed"
                    intensity={settings.lightIntensity}
                    castShadow
                    shadow-mapSize={[1024, 1024]}
                    shadow-camera-left={-9}
                    shadow-camera-right={9}
                    shadow-camera-top={9}
                    shadow-camera-bottom={-9}
                    shadow-camera-near={0.5}
                    shadow-camera-far={40}
                    shadow-normalBias={0.025}
                />
                <Suspense fallback={null}>
                    <MercuryEnvironment />
                    <MercuryFlow
                        onReady={onReady}
                        codeAnchor={codeAnchor}
                        sections={settings}
                        blockDensity={settings.blockDensity}
                        blockLife={settings.blockLife}
                        flowSpeed={settings.flowSpeed}
                        waveAmp={settings.waveAmp}
                        pullWobble={settings.pullWobble}
                        pullRadius={settings.pullRadius}
                        pullStretch={settings.pullStretch}
                        pointerResetSpeed={settings.pointerResetSpeed}
                        blockBevel={settings.blockBevel}
                        twist={settings.twist}
                        resolution={settings.resolution}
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
            </Canvas>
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
        </div>
    );
}
