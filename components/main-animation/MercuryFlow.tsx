import { useFrame, useThree } from "@react-three/fiber";
import {
    useDeferredValue,
    useEffect,
    useMemo,
    useRef,
    type RefObject,
} from "react";
import { DoubleSide, Group, Vector3, type Mesh } from "three";
import createMercuryGeometry from "./createMercuryGeometry";
import createMercuryUniforms from "./createMercuryUniforms";
import createMercuryVolume, {
    POINTER_SWEEP_TOP_U,
    sectionSettingsKey,
    type MercurySectionSettings,
} from "./createMercuryVolume";
import MercuryBlocks from "./MercuryBlocks";
import MercuryShadow from "./MercuryShadow";
import type { MercuryCodeAnchor } from "./MercuryCodeOverlay";
import {
    applyMercuryUniforms,
    MERCURY_TIME_PERIOD,
    patchMercurySurfaceShader,
} from "./mercuryShaders";
import useMercuryTouch from "./useMercuryTouch";
import useReducedMotion from "./useReducedMotion";
import { DISSOLVE_SPACING } from "./usePointerFocus";
import colorPalette from "../../pages/index/colorPalette";

/**
 * The ribbon itself: the resting volume meshed, deformed on the GPU, and wired
 * to the pointer. Everything the surface and the block field share — the clock,
 * the spawn focus, the touch response — is owned here and handed down as one set
 * of uniforms, because both are views of a single volume.
 */
export default function MercuryFlow({
    codeAnchor,
    onReady,
    sections,
    blockDensity = 0.2,
    blockLife = 2,
    flowSpeed = 1,
    waveAmp = 1,
    pullWobble = 0.65,
    pullRadius = 2.2,
    pullStretch = 0.8,
    pointerResetSpeed = 1,
    blockBevel = 0.25,
    twist = 0,
    resolution = 1,
    wireframe = false,
    shadowOpacity = 0.8,
    shadowSoftness = 22,
    shadowSpacing = 5,
    shadowOffset = 28,
    dissolveStrength = 1,
    dissolveSize = 6,
}: {
    /** Filled in with a function that says where the ribbon is on screen. */
    codeAnchor?: RefObject<MercuryCodeAnchor | null>;
    onReady?: () => void;
    sections: MercurySectionSettings;
    blockDensity?: number;
    blockLife?: number;
    flowSpeed?: number;
    waveAmp?: number;
    // Touch response: how long the ribbon rings after being let go, how wide a
    // region of it a grab owns, and how far that region trails the cursor.
    pullWobble?: number;
    pullRadius?: number;
    pullStretch?: number;
    pointerResetSpeed?: number;
    blockBevel?: number;
    twist?: number;
    resolution?: number;
    wireframe?: boolean;
    shadowOpacity?: number;
    shadowSoftness?: number;
    shadowSpacing?: number;
    shadowOffset?: number;
    dissolveStrength?: number;
    dissolveSize?: number;
}) {
    const { viewport, size, camera } = useThree();
    const portrait = viewport.width < viewport.height * 0.8;
    const volume = useMemo(() => createMercuryVolume(portrait), [portrait]);
    // The section controls arrive inside the shared settings object, whose
    // identity changes whenever any unrelated control moves. The rebuild keys on
    // their signature instead, and reads the values from the ref.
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
    useEffect(() => () => geometry.dispose(), [geometry]);

    // The uniform objects a compiled material keeps, so the frame loop below
    // writes through to them instead of replacing them. The spawn focus starts at
    // the top of its sweep rather than at the origin.
    const uniforms = useMemo(
        () =>
            createMercuryUniforms(
                volume.sampleCenter(POINTER_SWEEP_TOP_U, new Vector3()),
                POINTER_SWEEP_TOP_U + DISSOLVE_SPACING,
            ),
        [volume],
    );

    const group = useRef<Group>(null);
    const surface = useRef<Mesh>(null);
    const reportedReady = useRef(false);
    const readyFrame = useRef<number | null>(null);
    useEffect(
        () => () => {
            if (readyFrame.current !== null) {
                window.cancelAnimationFrame(readyFrame.current);
                readyFrame.current = null;
            }
        },
        [],
    );
    const reducedMotion = useReducedMotion();
    useMercuryTouch({ volume, group, uniforms, wobble: pullWobble });

    const scale = portrait
        ? Math.min(viewport.width / 12, viewport.height / 18)
        : Math.min(viewport.width / 18, viewport.height / 12.4);

    // Where the code overlay should begin a panel: a point of the resting
    // centerline taken through the group's live transform and the camera, so the
    // answer follows the layout and zoom without the
    // overlay knowing any of them exist. It is installed as a function and called
    // once per panel, so nothing here is projected per frame.
    const projected = useRef(new Vector3());
    useEffect(() => {
        if (!codeAnchor) return;
        codeAnchor.current = () => {
            if (!group.current) return null;
            // The middle of the ribbon: both tips run thin and near an edge.
            volume.sampleCenter(0.1 + Math.random() * 0.8, projected.current);
            group.current.localToWorld(projected.current);
            projected.current.project(camera);
            return {
                x: (projected.current.x * 0.5 + 0.5) * size.width,
                y: (-projected.current.y * 0.5 + 0.5) * size.height,
            };
        };
        return () => {
            codeAnchor.current = null;
        };
    }, [codeAnchor, volume, camera, size.width, size.height]);

    useFrame((_, delta) => {
        if (
            surface.current &&
            onReady &&
            !reportedReady.current &&
            readyFrame.current === null
        ) {
            // Report readiness after the frame containing the surface.
            readyFrame.current = window.requestAnimationFrame(() => {
                readyFrame.current = null;
                reportedReady.current = true;
                onReady();
            });
        }
        uniforms.uDissolveStrength.value = dissolveStrength;
        uniforms.uDissolveSize.value = dissolveSize;
        uniforms.uBlocks.value = blockDensity;
        uniforms.uBlockLife.value = blockLife;
        uniforms.uWave.value = waveAmp;
        uniforms.uPullRadius.value = pullRadius;
        uniforms.uPullStretch.value = pullStretch;
        // Reduced motion stops the ribbon's own drift. The touch response keeps
        // running: unlike the drift it only ever moves because the user moved.
        if (reducedMotion.current) return;
        // Account for normal slow frames; only limit long suspension jumps.
        const frame = Math.min(delta, 0.25);
        // Folded rather than left to run; see MERCURY_TIME_PERIOD. The ribbon's
        // normals are differences of sines, and an ever-growing clock is what made
        // them wander as the page aged.
        uniforms.uTime.value =
            (uniforms.uTime.value + frame * flowSpeed) % MERCURY_TIME_PERIOD;
        // The block lifecycle runs on real seconds, independent of flowSpeed.
        uniforms.uBlockTime.value += frame;
    });

    return (
        <group ref={group} scale={scale} rotation={[0.1, -0.16, 0]}>
            <MercuryShadow
                source={surface}
                geometry={geometry}
                uniforms={uniforms}
                opacity={shadowOpacity}
                softness={shadowSoftness}
                spacing={shadowSpacing}
                offset={shadowOffset}
            />
            <mesh
                ref={surface}
                geometry={geometry}
                frustumCulled={false}
                receiveShadow
            >
                <meshStandardMaterial
                    color={colorPalette.mercurySurface}
                    metalness={1}
                    roughness={0.095}
                    envMapIntensity={1.7}
                    side={DoubleSide}
                    wireframe={wireframe}
                    onBeforeCompile={(shader) => {
                        applyMercuryUniforms(shader, uniforms);
                        patchMercurySurfaceShader(shader);
                    }}
                    customProgramCacheKey={() => "mercury-surface-v11"}
                />
            </mesh>
            {blockDensity > 0 && (
                <MercuryBlocks
                    volume={volume}
                    sectionsKey={deferredSectionsKey}
                    uniforms={uniforms}
                    pointerResetSpeed={pointerResetSpeed}
                    blockBevel={blockBevel}
                    twist={deferredTwist}
                    wireframe={wireframe}
                />
            )}
        </group>
    );
}
