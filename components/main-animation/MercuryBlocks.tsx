import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
    CubeCamera,
    HalfFloatType,
    LinearMipmapLinearFilter,
    Matrix4,
    RGBADepthPacking,
    Vector3,
    WebGLCubeRenderTarget,
    type InstancedMesh,
} from "three";
import createMercuryBlocks from "./createMercuryBlocks";
import createMercuryBlockGeometry from "./createMercuryBlockGeometry";
import createMercuryStudio, {
    disposeMercuryStudio,
} from "./createMercuryStudio";
import type { MercuryUniforms } from "./createMercuryUniforms";
import type { MercuryVolume } from "./createMercuryVolume";
import {
    applyMercuryUniforms,
    patchMercuryBlockFadeShader,
    patchMercuryBlockShader,
} from "./mercuryShaders";
import usePointerFocus from "./usePointerFocus";
import useReducedMotion from "./useReducedMotion";
import colorPalette from "../../pages/index/colorPalette";

// Frames between cube captures. A capture is six renders, and the environment
// is static, so the cadence only has to keep up with the pointer sliding the
// panels along.
const CAPTURE_INTERVAL = 4;

/**
 * The shards: the same volume, sampled into a grid of cells and rendered as
 * instances that emerge from the ribbon, dwell, and are carried away.
 */
export default function MercuryBlocks({
    volume,
    sectionsKey,
    uniforms,
    pointerResetSpeed,
    blockBevel,
    twist,
    wireframe,
}: {
    volume: MercuryVolume;
    sectionsKey: string;
    uniforms: MercuryUniforms;
    pointerResetSpeed: number;
    blockBevel: number;
    twist: number;
    wireframe: boolean;
}) {
    const mesh = useRef<InstancedMesh>(null);
    const reducedMotion = useReducedMotion();
    // The focus has to settle before the capture below reads where it landed,
    // and R3F runs frame callbacks in the order they were registered.
    usePointerFocus({
        volume,
        reference: mesh,
        pointer: uniforms.uPointer,
        reducedMotion,
        resetSpeed: pointerResetSpeed,
        dissolvePosition: uniforms.uDissolvePosition,
    });

    const blocks = useMemo(
        () => createMercuryBlocks(volume),
        // The volume's twist parameter and section shapes are written by
        // MercuryFlow before this renders, so the occupancy must be recomputed
        // when either of them changes.
        [volume, sectionsKey, twist],
    );
    const blockGeometry = useMemo(
        () => createMercuryBlockGeometry(blocks, blockBevel),
        [blocks, blockBevel],
    );
    useEffect(() => () => blockGeometry.dispose(), [blockGeometry]);

    // One global cube capture, shared by every block. It is a designed
    // environment rather than a mirror of the scene: the capture camera sees
    // only the studio panels plus the background colour, and follows the pointer
    // so the key light always sits in the blocks' mirror corridor. Half-float so
    // the panels can run above 1.
    const { gl, scene } = useThree();
    const cubeTarget = useMemo(
        () =>
            new WebGLCubeRenderTarget(256, {
                type: HalfFloatType,
                generateMipmaps: true,
                minFilter: LinearMipmapLinearFilter,
            }),
        [],
    );
    const cubeCamera = useMemo(() => {
        const camera = new CubeCamera(0.5, 60, cubeTarget);
        // Layer 1 only, deliberately: the capture sees the designed panels and
        // the background colour, never the ribbon. This camera sits inside the
        // flow, so letting it see the ribbon made every block mirror a bright
        // surface tearing past it, re-captured a few times a second against a
        // frame rate several times higher — thousands of tiny faces flickering
        // white as the capture swapped underneath them.
        camera.layers.set(1);
        return camera;
    }, [cubeTarget]);
    const studio = useMemo(() => createMercuryStudio(), []);
    useEffect(() => () => disposeMercuryStudio(studio), [studio]);
    const captureTick = useRef(0);
    const capturePosition = useRef(new Vector3()).current;

    useFrame(() => {
        if (!mesh.current) return;
        if (captureTick.current++ % CAPTURE_INTERVAL !== 0) return;
        const focus = uniforms.uPointer.value;
        capturePosition.copy(focus).applyMatrix4(mesh.current.matrixWorld);
        cubeCamera.position.copy(capturePosition);
        for (const panel of studio) {
            panel.mesh.position.copy(focus).add(panel.offset);
            // The enclosure is centred on the capture point and has no
            // direction to aim; aiming at a point it already occupies would
            // build a degenerate rotation.
            if (panel.offset.lengthSq() > 0) panel.mesh.lookAt(capturePosition);
        }
        cubeCamera.update(gl, scene);
        // The standard material cannot sample this cube map directly: the engine
        // first prefilters it into a roughness chain, and it only re-runs that
        // conversion when the texture's prefilter version moves. A render target
        // never moves it by itself, so without this the prefilter happens exactly
        // once — on the very first capture — and every block goes on mirroring
        // that one stale frame forever, sharp and shimmering as the shards rotate
        // across its texels.
        cubeTarget.texture.needsPMREMUpdate = true;
    });
    useEffect(() => () => cubeTarget.dispose(), [cubeTarget]);

    useLayoutEffect(() => {
        if (!mesh.current) return;
        const matrix = new Matrix4();
        for (let index = 0; index < blocks.length; index++) {
            matrix.makeTranslation(blocks[index].position);
            mesh.current.setMatrixAt(index, matrix);
        }
        mesh.current.instanceMatrix.needsUpdate = true;
    }, [blocks]);

    return (
        <>
            <instancedMesh
                ref={mesh}
                args={[undefined, undefined, blocks.length]}
                frustumCulled={false}
                castShadow
                receiveShadow
            >
                <primitive object={blockGeometry} attach="geometry" />
                {/* Full metalness: any diffuse albedo would add a view- and
                normal-independent wash (ambient, directional, and diffuse
                IBL all scale with envMapIntensity too), which is what made
                every face read as the same flat matte gray. The jittered
                facet normals carry the reflections. Roughness is the mip
                selector into the prefiltered environment, so it stays off the
                sharpest level: a few thousand small faces each resolving one
                texel of it is what crawled and flickered. */}
                <meshStandardMaterial
                    color={colorPalette.mercurySurface}
                    metalness={1}
                    roughness={0.1}
                    envMap={cubeTarget.texture}
                    envMapIntensity={1.2}
                    wireframe={wireframe}
                    onBeforeCompile={(shader) => {
                        applyMercuryUniforms(shader, uniforms);
                        patchMercuryBlockFadeShader(shader);
                    }}
                    customProgramCacheKey={() => "mercury-blocks-v12"}
                />
                <meshDepthMaterial
                    attach="customDepthMaterial"
                    depthPacking={RGBADepthPacking}
                    onBeforeCompile={(shader) => {
                        applyMercuryUniforms(shader, uniforms);
                        patchMercuryBlockShader(shader);
                    }}
                    customProgramCacheKey={() => "mercury-block-depth-v11"}
                />
            </instancedMesh>
            {studio.map(({ mesh: panel }) => (
                <primitive key={panel.uuid} object={panel} />
            ))}
        </>
    );
}
