import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { ACESFilmicToneMapping } from "three";
import MercuryEnvironment from "../../components/mercury/MercuryEnvironment";
import MercuryFlow from "../../components/mercury/MercuryFlow";
import { MERCURY_BACKGROUND } from "../../components/mercury/mercuryShaders";
import { css } from "../../styled-system/css";

export default function Page() {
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
                <ambientLight color={MERCURY_BACKGROUND} intensity={0.5} />
                <directionalLight
                    position={[-5, 7, 3]}
                    color="#fff8ed"
                    intensity={2}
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
                    <MercuryFlow blockTransition={1} />
                </Suspense>
            </Canvas>
        </main>
    );
}
