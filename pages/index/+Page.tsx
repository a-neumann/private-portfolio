import { Stats } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { ACESFilmicToneMapping } from "three";
import MercuryDevControls, {
    defaultMercurySettings,
} from "../../components/mercury/MercuryDevControls";
import MercuryEnvironment from "../../components/mercury/MercuryEnvironment";
import MercuryFlow from "../../components/mercury/MercuryFlow";
import MercuryCodeOverlay, {
    type MercuryCodeAnchor,
} from "../../components/mercury/MercuryCodeOverlay";
import { MERCURY_BACKGROUND } from "../../components/mercury/mercuryShaders";
import { css } from "../../styled-system/css";

function CameraZoom({ zoom }: { zoom: number }) {
    const camera = useThree((state) => state.camera);
    useEffect(() => {
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
    }, [camera, zoom]);
    return null;
}

export default function Page() {
    const [settings, setSettings] = useState(defaultMercurySettings);
    // The scene fills this in; the overlay asks it where the ribbon is each time
    // it wants a panel.
    const codeAnchor = useRef<MercuryCodeAnchor | null>(null);
    return (
        <main
            className={css({
                width: "100%",
                height: "100dvh",
                overflow: "hidden",
                backgroundColor: "#d2ccc1",
            })}
        >
            <Canvas
                shadows
                orthographic
                camera={{ position: [0, 0, 20], zoom: 70, near: 0.1, far: 100 }}
                dpr={[1, 2]}
                gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
                aria-label="Slowly flowing liquid mercury with silver folds emerging into a cluster of blocks"
            >
                <color attach="background" args={[MERCURY_BACKGROUND]} />
                <Stats />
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
                columns={settings.codeColumns}
                scale={settings.codeScale}
                speed={settings.codeSpeed}
                hold={settings.codeHold}
                fade={settings.codeFade}
                gap={settings.codeGap}
            />
            {import.meta.env.DEV && (
                <MercuryDevControls
                    settings={settings}
                    onChange={setSettings}
                />
            )}
        </main>
    );
}
