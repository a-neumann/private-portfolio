import { useFrame, useThree } from "@react-three/fiber";
import {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    type RefObject,
} from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
    BackSide,
    BoxGeometry,
    BufferAttribute,
    CubeCamera,
    DoubleSide,
    HalfFloatType,
    LinearMipmapLinearFilter,
    Mesh,
    MeshBasicMaterial,
    Plane,
    PlaneGeometry,
    Raycaster,
    RGBADepthPacking,
    type MeshStandardMaterial,
    InstancedBufferAttribute,
    Matrix4,
    SphereGeometry,
    Vector3,
    Vector4,
    WebGLCubeRenderTarget,
    type InstancedMesh,
    type IUniform,
} from "three";
import createMercuryBlocks from "./createMercuryBlocks";
import {
    POINTER_SWEEP_BOTTOM_U,
    POINTER_SWEEP_TOP_U,
    type MercuryVolume,
} from "./createMercuryVolume";
import {
    MERCURY_BLOCK_SIZE,
    mercuryBlockFadeShader,
    mercuryBlockVertexShader,
    mercuryBlockPositionShader,
} from "./mercuryShaders";

const UP = new Vector3(0, 1, 0);
const X_AXIS = new Vector3(1, 0, 0);
// How fast the focus tracks the cursor while it hovers the flow. The ease
// back to the home point has its own (tunable, slower) speed instead.
const POINTER_FOLLOW_SPEED = 5;
// Raw pointer events arrive jittery, so the raycast is only resampled on
// this cadence; the easing below still runs every frame toward the last
// sample, which smooths the noise out entirely.
const POINTER_SAMPLE_INTERVAL = 0.3;
// Seconds for the idle focus to travel down the ribbon and back.
const POINTER_SWEEP_PERIOD = 22;

// Idle focus position: a cosine between the sweep bounds, so its velocity is
// zero at both ends and the focus never jerks when it turns around.
const sweepU = (phase: number) =>
    POINTER_SWEEP_BOTTOM_U +
    (POINTER_SWEEP_TOP_U - POINTER_SWEEP_BOTTOM_U) *
        (0.5 + 0.5 * Math.cos(phase * Math.PI * 2));

// Its inverse, on the descending branch: where in the cycle a given position
// along the ribbon sits.
const sweepPhase = (u: number) => {
    const span =
        (u - POINTER_SWEEP_BOTTOM_U) /
        (POINTER_SWEEP_TOP_U - POINTER_SWEEP_BOTTOM_U);
    return Math.acos(Math.min(1, Math.max(-1, span * 2 - 1))) / (Math.PI * 2);
};

const seeded = (index: number, salt: number) => {
    const noise = Math.sin((index + 1) * salt) * 43758.5453;
    return noise - Math.floor(noise);
};

type Props = {
    volume: MercuryVolume;
    sectionsKey: string;
    time: IUniform<number>;
    blockTime: IUniform<number>;
    density: IUniform<number>;
    wave: IUniform<number>;
    blockLife: IUniform<number>;
    pointer: IUniform<Vector3>;
    // The touch response, owned by the flow: where the surface was grabbed,
    // how far it is held out, and where the cursor is. The blocks ride the same
    // deformMercury as the ribbon, so they follow a drag without any extra work.
    grab: IUniform<Vector3>;
    pull: IUniform<Vector3>;
    touch: IUniform<Vector4>;
    pullRadius: IUniform<number>;
    pullStretch: IUniform<number>;
    pointerResetSpeed: number;
    // Shared with the flow's own clock: while reduced motion is on, the focus
    // holds still instead of walking the ribbon on its own.
    reducedMotion: RefObject<boolean>;
    blockBevel: number;
    twist: number;
    wireframe: boolean;
};

export default function MercuryBlocks({
    volume,
    sectionsKey,
    time,
    blockTime,
    density,
    wave,
    blockLife,
    pointer,
    grab,
    pull,
    touch,
    pullRadius,
    pullStretch,
    pointerResetSpeed,
    reducedMotion,
    blockBevel,
    twist,
    wireframe,
}: Props) {
    const mesh = useRef<InstancedMesh>(null);
    const blocks = useMemo(
        () => createMercuryBlocks(volume),
        // The volume's twist parameter and section shapes are written by
        // MercuryFlow before this renders, so the occupancy must be
        // recomputed when either of them changes.
        [volume, sectionsKey, twist],
    );

    // The edges are beveled for real: one segment of chamfer around every
    // edge and corner, whose vertices carry the rounding's own normals. That
    // single grade of triangles is what makes both the silhouette and the
    // shading read as rounded — a purely normal-based fake never reaches the
    // outline, so at block scale it disappears. blockBevel is the edge
    // thickness as a fraction of the block size, 0 being the hard box.
    //
    // The flat face interiors keep the old trick: a flat face mirrors exactly
    // one environment direction, which renders as one uniform color per face
    // — a sticker, not a mirror. Tilting those normals a few degrees makes
    // every face sweep a gradient of the environment across itself
    // (Gouraud-interpolated normals), so the shards read as polished metal.
    // The bevel is deliberately left out of that jitter so its fillet stays
    // one continuous round.
    const blockGeometry = useMemo(() => {
        const radius = blockBevel * MERCURY_BLOCK_SIZE;
        const geometry = radius
            ? new RoundedBoxGeometry(
                  MERCURY_BLOCK_SIZE,
                  MERCURY_BLOCK_SIZE,
                  MERCURY_BLOCK_SIZE,
                  1,
                  radius,
              )
            : new BoxGeometry(
                  MERCURY_BLOCK_SIZE,
                  MERCURY_BLOCK_SIZE,
                  MERCURY_BLOCK_SIZE,
              );
        const normals = geometry.getAttribute("normal");
        const normal = new Vector3();
        const tangent = new Vector3();
        const bitangent = new Vector3();
        const flatFace = 0.999; // a normal this axis-aligned sits on a flat face
        const jitter = 0.12; // radians of facet tilt
        // Whole triangles rather than single vertices: only the fully flat
        // ones take the facet tilt, so every bevel triangle keeps its
        // analytic normal and the fillet shades as one continuous round.
        for (let corner = 0; corner < normals.count; corner += 3) {
            let flat = true;
            for (let offset = 0; offset < 3; offset++) {
                normal.fromBufferAttribute(normals, corner + offset);
                flat &&=
                    Math.max(
                        Math.abs(normal.x),
                        Math.abs(normal.y),
                        Math.abs(normal.z),
                    ) > flatFace;
            }
            if (!flat) continue;
            for (let offset = 0; offset < 3; offset++) {
                const index = corner + offset;
                normal.fromBufferAttribute(normals, index);
                tangent
                    .crossVectors(
                        normal,
                        Math.abs(normal.y) > 0.9 ? X_AXIS : UP,
                    )
                    .normalize();
                bitangent.crossVectors(normal, tangent);
                tangent.multiplyScalar(
                    (seeded(index, 12.9898) - 0.5) * 2 * jitter,
                );
                bitangent.multiplyScalar(
                    (seeded(index, 78.233) - 0.5) * 2 * jitter,
                );
                normal.add(tangent).add(bitangent).normalize();
                normals.setXYZ(index, normal.x, normal.y, normal.z);
            }
        }
        normals.needsUpdate = true;
        // The per-instance attributes are built for this geometry instead of
        // being shared into it: a bevel change builds a new geometry and
        // disposes the old one, and a dispose frees the buffers of every
        // attribute it knows about, so shared ones would go with it and leave
        // the new geometry drawing with unbound attributes.
        geometry.setAttribute(
            "flowPosition",
            new InstancedBufferAttribute(
                new Float32Array(blocks.map((block) => block.flowPosition)),
                1,
            ),
        );
        geometry.setAttribute(
            "blockDrift",
            new InstancedBufferAttribute(
                new Float32Array(
                    blocks.flatMap((block) => [
                        block.drift.x,
                        block.drift.y,
                        block.drift.z,
                    ]),
                ),
                3,
            ),
        );
        return geometry;
    }, [blocks, blockBevel]);

    useEffect(() => () => blockGeometry.dispose(), [blockGeometry]);

    // One global cube capture, shared by every block. It is a designed
    // environment rather than a mirror of the scene: the capture camera sees
    // only the layer-1 light planes below plus the background colour, and
    // follows the pointer so the key light always sits in the blocks' mirror
    // corridor. Half-float so the planes can run above 1.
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
    // Pointer focus: the cursor is cast onto the flow's plane and carried
    // into volume space, where it becomes the sole spawn region (pointerGate
    // in the shaders). The pointer is "over the flow" when the hit lands
    // near the centerline anywhere along the ribbon; otherwise the focus is
    // idle and sweeps the length of the ribbon on its own.
    const pointerRay = useMemo(() => new Raycaster(), []);
    const flowPlane = useMemo(() => new Plane(new Vector3(0, 0, 1), 0), []);
    const pointerHit = useRef(new Vector3()).current;
    // The throttled raycast result: the focus eases toward this fixed
    // sample, which is refreshed every POINTER_SAMPLE_INTERVAL seconds.
    const pointerSample = useRef(POINTER_SAMPLE_INTERVAL);
    const pointerTarget = useRef(
        volume.sampleCenter(POINTER_SWEEP_TOP_U, new Vector3()),
    ).current;
    const pointerOverFlow = useRef(false);
    // Position within the idle cycle: 0 at the top of the sweep, 0.5 at the
    // bottom, 1 back at the top.
    const idlePhase = useRef(0);
    // R3F reports the pointer at the screen center before any real movement;
    // ignore it until the cursor has actually moved.
    const pointerMoved = useRef(false);
    useEffect(() => {
        const mark = () => {
            pointerMoved.current = true;
        };
        window.addEventListener("pointermove", mark);
        return () => window.removeEventListener("pointermove", mark);
    }, []);
    // The reflection environment, riding along with the capture point. Layer 1:
    // only the capture cameras see it.
    //
    // A gradient studio: an inverted sphere painted dark at the floor and soft
    // at the ceiling, with one oversized key panel in front of it that fades
    // from a bright core to the dome's own level at its edges. Both halves are
    // vertex-coloured, so every direction the shards can mirror has its own
    // value and the metal has a full tonal range to read.
    //
    // The gradient is the whole point. A uniform panel is a binary: a face
    // either mirrors the panel and clips to white, or misses it and hits the
    // black dome, which is what made the field read as flat two-tone tiles.
    // With a continuous environment, the bevel's curved normals sweep it, the
    // ±7-degree facet jitter finally has something to sample, and each face
    // carries a shade of its own. The key is also pushed off the front faces'
    // mirror corridor (local azimuth 0, the axis-aligned +z normal) so those
    // faces land on its shoulder rather than its flat core.
    const captureLights = useMemo(() => {
        const dome = new Mesh(
            new SphereGeometry(30, 32, 16),
            new MeshBasicMaterial({
                toneMapped: false,
                side: BackSide,
                vertexColors: true,
            }),
        );
        const domePositions = dome.geometry.getAttribute("position");
        const domeColors = new Float32Array(domePositions.count * 3);
        for (let index = 0; index < domePositions.count; index++) {
            const height = domePositions.getY(index) / 60 + 0.5;
            const value = 0.015 + 0.3 * height * height;
            domeColors[index * 3] = value;
            domeColors[index * 3 + 1] = value;
            domeColors[index * 3 + 2] = value * 1.1;
        }
        dome.geometry.setAttribute("color", new BufferAttribute(domeColors, 3));
        dome.layers.set(1);

        const key = new Mesh(
            new PlaneGeometry(14, 18, 14, 18),
            new MeshBasicMaterial({
                toneMapped: false,
                side: DoubleSide,
                vertexColors: true,
            }),
        );
        const keyPositions = key.geometry.getAttribute("position");
        const keyColors = new Float32Array(keyPositions.count * 3);
        for (let index = 0; index < keyPositions.count; index++) {
            const across = Math.abs(keyPositions.getX(index)) / 7;
            const up = Math.abs(keyPositions.getY(index)) / 9;
            const edge = Math.min(1, Math.hypot(across, up));
            const core = 1 - edge * edge * (3 - 2 * edge);
            const value = 0.06 + 1.1 * core;
            keyColors[index * 3] = value;
            keyColors[index * 3 + 1] = value;
            keyColors[index * 3 + 2] = value * 1.02;
        }
        key.geometry.setAttribute("color", new BufferAttribute(keyColors, 3));
        key.layers.set(1);

        // A zero offset puts a mesh at the capture point itself, which the
        // frame loop below reads as "nothing to aim at".
        return [
            { mesh: dome, offset: new Vector3() },
            { mesh: key, offset: new Vector3(-2.6, 2.2, 11.8) },
        ];
    }, []);
    useEffect(
        () => () => {
            for (const { mesh } of captureLights) {
                mesh.geometry.dispose();
                (mesh.material as MeshBasicMaterial).dispose();
            }
        },
        [captureLights],
    );
    const captureTick = useRef(0);
    const capturePosition = useRef(new Vector3()).current;
    useFrame((state, delta) => {
        if (!mesh.current) return;
        // Pointer focus update: resample the cursor on a fixed cadence and
        // ease toward the sample every frame. Following the raw per-frame
        // pointer made the focus jitter; a throttled target cannot.
        pointerSample.current -= delta;
        if (pointerSample.current <= 0) {
            pointerSample.current = POINTER_SAMPLE_INTERVAL;
            pointerRay.setFromCamera(state.pointer, state.camera);
            if (pointerRay.ray.intersectPlane(flowPlane, pointerHit)) {
                mesh.current.worldToLocal(pointerHit);
                const wasOverFlow = pointerOverFlow.current;
                pointerOverFlow.current =
                    pointerMoved.current && volume.onFlow(pointerHit);
                if (pointerOverFlow.current) {
                    pointerTarget.copy(pointerHit);
                } else if (wasOverFlow) {
                    // Letting go resumes the sweep from wherever the focus
                    // already sits, instead of sliding the whole length of the
                    // ribbon to catch up with whatever phase it reached.
                    let nearest = 0;
                    let closest = Infinity;
                    for (
                        let index = 0;
                        index < volume.centers.length;
                        index++
                    ) {
                        const distance = pointer.value.distanceToSquared(
                            volume.centers[index],
                        );
                        if (distance < closest) {
                            closest = distance;
                            nearest = index;
                        }
                    }
                    idlePhase.current = sweepPhase(
                        nearest / (volume.centers.length - 1),
                    );
                }
            }
        }
        // Idle: the focus walks the ribbon, down and back, forever. Under
        // reduced motion it holds at whatever point it had reached.
        if (!pointerOverFlow.current && !reducedMotion.current) {
            idlePhase.current =
                (idlePhase.current + delta / POINTER_SWEEP_PERIOD) % 1;
            volume.sampleCenter(sweepU(idlePhase.current), pointerTarget);
        }
        pointer.value.lerp(
            pointerTarget,
            Math.min(
                1,
                delta *
                    (pointerOverFlow.current
                        ? POINTER_FOLLOW_SPEED
                        : pointerResetSpeed),
            ),
        );
        // Six renders per capture. The captured environment is static, so this
        // cadence only has to keep up with the pointer sliding the panels.
        if (captureTick.current++ % 4 !== 0) return;
        capturePosition
            .copy(pointer.value)
            .applyMatrix4(mesh.current.matrixWorld);
        cubeCamera.position.copy(capturePosition);
        for (const { mesh: light, offset } of captureLights) {
            light.position.copy(pointer.value).add(offset);
            // The enclosure is centred on the capture point and has no
            // direction to aim; aiming at a point it already occupies would
            // build a degenerate rotation.
            if (offset.lengthSq() > 0) light.lookAt(capturePosition);
        }
        cubeCamera.update(gl, scene);
        // The standard material cannot sample this cube map directly: the
        // engine first prefilters it into a roughness chain, and it only
        // re-runs that conversion when the texture's prefilter version moves.
        // A render target never moves it by itself, so without this the
        // prefilter happens exactly once — on the very first capture — and
        // every block goes on mirroring that one stale frame forever, sharp
        // and shimmering as the shards rotate across its texels.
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

    function configureVertexShader(
        shader: Parameters<MeshStandardMaterial["onBeforeCompile"]>[0],
    ) {
        shader.uniforms.uTime = time;
        shader.uniforms.uBlockTime = blockTime;
        shader.uniforms.uBlocks = density;
        shader.uniforms.uWave = wave;
        shader.uniforms.uBlockLife = blockLife;
        shader.uniforms.uPointer = pointer;
        shader.uniforms.uGrab = grab;
        shader.uniforms.uPull = pull;
        shader.uniforms.uTouch = touch;
        shader.uniforms.uPullRadius = pullRadius;
        shader.uniforms.uPullStretch = pullStretch;
        shader.vertexShader = mercuryBlockVertexShader + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
            "#include <begin_vertex>",
            mercuryBlockPositionShader,
        );
    }

    // The depth material only needs the vertex patch; the visible material
    // additionally fades metalness, roughness, and color toward a dull
    // background-colored cube as the block leaves the volume.
    function configureFadeShader(
        shader: Parameters<MeshStandardMaterial["onBeforeCompile"]>[0],
    ) {
        configureVertexShader(shader);
        shader.fragmentShader = mercuryBlockFadeShader + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader
            .replace(
                "#include <color_fragment>",
                "#include <color_fragment>\n" +
                    "diffuseColor.rgb = mix(mercuryBlockBackgroundColor, diffuseColor.rgb, vBlockFade);",
            )
            .replace(
                "#include <metalnessmap_fragment>",
                "#include <metalnessmap_fragment>\n" +
                    "metalnessFactor *= vBlockFade;",
            )
            .replace(
                "#include <roughnessmap_fragment>",
                "#include <roughnessmap_fragment>\n" +
                    "roughnessFactor = mix(1.0, roughnessFactor, vBlockFade);",
            );
    }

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
                    color="#fff9ed"
                    metalness={1}
                    roughness={0.1}
                    envMap={cubeTarget.texture}
                    envMapIntensity={1.2}
                    wireframe={wireframe}
                    onBeforeCompile={configureFadeShader}
                    customProgramCacheKey={() => "mercury-blocks-v12"}
                />
                <meshDepthMaterial
                    attach="customDepthMaterial"
                    depthPacking={RGBADepthPacking}
                    onBeforeCompile={configureVertexShader}
                    customProgramCacheKey={() => "mercury-block-depth-v11"}
                />
            </instancedMesh>
            {captureLights.map(({ mesh: light }) => (
                <primitive key={light.uuid} object={light} />
            ))}
        </>
    );
}
