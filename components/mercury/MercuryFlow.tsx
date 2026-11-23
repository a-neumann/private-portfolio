import { useFrame, useThree } from "@react-three/fiber";
import { useDeferredValue, useEffect, useMemo, useRef } from "react";
import { DoubleSide } from "three";
import createMercuryGeometry from "./createMercuryGeometry";
import createMercuryVolume from "./createMercuryVolume";
import MercuryBlocks from "./MercuryBlocks";
import {
    mercuryFadeShader,
    mercurySurfaceClipShader,
    mercurySurfaceFragmentShader,
    mercurySurfaceNormalShader,
    mercurySurfacePositionShader,
    mercurySurfaceVertexShader,
} from "./mercuryShaders";

export default function MercuryFlow({
    blockTransition = 1,
    flowSpeed = 1,
    waveAmp = 1,
    twist = 0,
    resolution = 1,
    wireframe = false,
}: {
    blockTransition?: number;
    flowSpeed?: number;
    waveAmp?: number;
    twist?: number;
    resolution?: number;
    wireframe?: boolean;
}) {
    const volume = useMemo(() => createMercuryVolume(), []);
    // Rebuilding the mesh is the expensive part of a slider drag, so React
    // defers these values and keeps the controls responsive meanwhile.
    const deferredTwist = useDeferredValue(twist);
    const deferredResolution = useDeferredValue(resolution);
    const geometry = useMemo(() => {
        volume.params.twist = deferredTwist;
        return createMercuryGeometry(volume, deferredResolution);
    }, [volume, deferredTwist, deferredResolution]);
    // Compiled materials retain these uniform objects. Refs preserve their
    // identity across Fast Refresh and prop changes, unlike memoized values.
    const time = useRef({ value: 0 }).current;
    const transition = useRef({ value: blockTransition }).current;
    const wave = useRef({ value: waveAmp }).current;
    const reducedMotion = useRef(false);
    const { viewport } = useThree();
    const portrait = viewport.width < viewport.height * 0.8;
    const scale = portrait
        ? Math.min(viewport.width / 12, viewport.height / 18)
        : Math.min(viewport.width / 18, viewport.height / 12.4);

    useEffect(() => {
        const preference = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        const update = () => {
            reducedMotion.current = preference.matches;
        };
        update();
        preference.addEventListener("change", update);
        return () => preference.removeEventListener("change", update);
    }, []);

    useEffect(() => () => geometry.dispose(), [geometry]);

    useFrame((_, delta) => {
        transition.value = blockTransition;
        wave.value = waveAmp;
        // Account for normal slow frames; only limit long suspension jumps.
        if (!reducedMotion.current)
            time.value += Math.min(delta, 0.25) * flowSpeed;
    });

    return (
        <group scale={scale} rotation={[0.1, -0.16, portrait ? 0.55 : 0]}>
            <mesh geometry={geometry} frustumCulled={false} receiveShadow>
                <meshStandardMaterial
                    color="#fff9ed"
                    metalness={1}
                    roughness={0.095}
                    envMapIntensity={1.7}
                    side={DoubleSide}
                    wireframe={wireframe}
                    onBeforeCompile={(shader) => {
                        shader.uniforms.uTime = time;
                        shader.uniforms.uBlocks = transition;
                        shader.uniforms.uWave = wave;
                        shader.vertexShader =
                            mercurySurfaceVertexShader + shader.vertexShader;
                        shader.vertexShader = shader.vertexShader
                            .replace(
                                "#include <beginnormal_vertex>",
                                mercurySurfaceNormalShader,
                            )
                            .replace(
                                "#include <begin_vertex>",
                                mercurySurfacePositionShader,
                            );
                        shader.fragmentShader =
                            mercurySurfaceFragmentShader +
                            shader.fragmentShader;
                        shader.fragmentShader = shader.fragmentShader
                            .replace(
                                "#include <clipping_planes_fragment>",
                                "#include <clipping_planes_fragment>\n" +
                                    mercurySurfaceClipShader,
                            )
                            .replace(
                                "#include <dithering_fragment>",
                                mercuryFadeShader,
                            );
                    }}
                    customProgramCacheKey={() => "mercury-surface-v2"}
                />
            </mesh>
            {blockTransition > 0 && (
                <MercuryBlocks
                    volume={volume}
                    time={time}
                    transition={transition}
                    wave={wave}
                    twist={deferredTwist}
                    wireframe={wireframe}
                />
            )}
        </group>
    );
}
