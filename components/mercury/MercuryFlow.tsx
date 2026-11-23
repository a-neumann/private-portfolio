import { useFrame, useThree } from "@react-three/fiber";
import { useDeferredValue, useEffect, useMemo, useRef } from "react";
import { DoubleSide, Vector3 } from "three";
import createMercuryGeometry from "./createMercuryGeometry";
import createMercuryVolume, {
    POINTER_SWEEP_TOP_U,
    sectionSettingsKey,
    type MercurySectionSettings,
} from "./createMercuryVolume";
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
    sections,
    blockDensity = 0.2,
    blockLife = 2,
    flowSpeed = 1,
    waveAmp = 1,
    pointerResetSpeed = 1,
    blockBevel = 0.25,
    twist = 0,
    resolution = 1,
    wireframe = false,
}: {
    sections: MercurySectionSettings;
    blockDensity?: number;
    blockLife?: number;
    flowSpeed?: number;
    waveAmp?: number;
    pointerResetSpeed?: number;
    blockBevel?: number;
    twist?: number;
    resolution?: number;
    wireframe?: boolean;
}) {
    const volume = useMemo(() => createMercuryVolume(), []);
    // The section controls arrive inside the shared settings object, whose
    // identity changes whenever any unrelated control moves. The rebuild keys
    // on their signature instead, and reads the values from the ref.
    const sectionsRef = useRef(sections);
    sectionsRef.current = sections;
    const sectionsKey = sectionSettingsKey(sections);
    // Rebuilding the mesh is the expensive part of a slider drag, so React
    // defers these values and keeps the controls responsive meanwhile.
    const deferredTwist = useDeferredValue(twist);
    const deferredResolution = useDeferredValue(resolution);
    const deferredSectionsKey = useDeferredValue(sectionsKey);
    const geometry = useMemo(() => {
        volume.params.twist = deferredTwist;
        volume.setSections(sectionsRef.current);
        return createMercuryGeometry(volume, deferredResolution);
    }, [volume, deferredTwist, deferredResolution, deferredSectionsKey]);
    // Compiled materials retain these uniform objects. Refs preserve their
    // identity across Fast Refresh and prop changes, unlike memoized values.
    const time = useRef({ value: 0 }).current;
    // The block lifecycle runs on real seconds, independent of flowSpeed.
    const blockTime = useRef({ value: 0 }).current;
    const density = useRef({ value: blockDensity }).current;
    const blockLifeUniform = useRef({ value: blockLife }).current;
    const wave = useRef({ value: waveAmp }).current;
    // The pointer is the single spawn control for the block field and the
    // holes it carves in the ribbon, so both materials share one uniform.
    // It starts at the top of the idle sweep, where the focus begins its cycle.
    const pointer = useMemo(
        () => ({
            value: volume.sampleCenter(POINTER_SWEEP_TOP_U, new Vector3()),
        }),
        [volume],
    );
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
        density.value = blockDensity;
        blockLifeUniform.value = blockLife;
        wave.value = waveAmp;
        // Account for normal slow frames; only limit long suspension jumps.
        if (!reducedMotion.current) {
            const frame = Math.min(delta, 0.25);
            time.value += frame * flowSpeed;
            blockTime.value += frame;
        }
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
                        shader.uniforms.uBlockTime = blockTime;
                        shader.uniforms.uBlocks = density;
                        shader.uniforms.uWave = wave;
                        shader.uniforms.uBlockLife = blockLifeUniform;
                        shader.uniforms.uPointer = pointer;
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
                    customProgramCacheKey={() => "mercury-surface-v8"}
                />
            </mesh>
            {blockDensity > 0 && (
                <MercuryBlocks
                    volume={volume}
                    sectionsKey={deferredSectionsKey}
                    time={time}
                    blockTime={blockTime}
                    density={density}
                    wave={wave}
                    blockLife={blockLifeUniform}
                    pointer={pointer}
                    pointerResetSpeed={pointerResetSpeed}
                    reducedMotion={reducedMotion}
                    blockBevel={blockBevel}
                    twist={deferredTwist}
                    wireframe={wireframe}
                />
            )}
        </group>
    );
}
