import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
    BoxGeometry,
    Color,
    CubeCamera,
    DoubleSide,
    HalfFloatType,
    LinearMipmapLinearFilter,
    Mesh,
    MeshBasicMaterial,
    PlaneGeometry,
    RGBADepthPacking,
    type MeshStandardMaterial,
    InstancedBufferAttribute,
    Matrix4,
    Vector3,
    WebGLCubeRenderTarget,
    type InstancedMesh,
    type IUniform,
} from "three";
import createMercuryBlocks from "./createMercuryBlocks";
import type { MercuryVolume } from "./createMercuryVolume";
import {
    MERCURY_BLOCK_SIZE,
    mercuryBlockFadeShader,
    mercuryBlockVertexShader,
    mercuryBlockPositionShader,
} from "./mercuryShaders";

const UP = new Vector3(0, 1, 0);
const X_AXIS = new Vector3(1, 0, 0);

const seeded = (index: number, salt: number) => {
    const noise = Math.sin((index + 1) * salt) * 43758.5453;
    return noise - Math.floor(noise);
};

type Props = {
    volume: MercuryVolume;
    time: IUniform<number>;
    blockTime: IUniform<number>;
    density: IUniform<number>;
    wave: IUniform<number>;
    blockLife: IUniform<number>;
    twist: number;
    wireframe: boolean;
};

export default function MercuryBlocks({
    volume,
    time,
    blockTime,
    density,
    wave,
    blockLife,
    twist,
    wireframe,
}: Props) {
    const mesh = useRef<InstancedMesh>(null);
    const blocks = useMemo(
        () => createMercuryBlocks(volume),
        // The volume's twist parameter is written by MercuryFlow before this
        // renders, so the occupancy must be recomputed when twist changes.
        [volume, twist],
    );
    const flowPositions = useMemo(
        () =>
            new InstancedBufferAttribute(
                new Float32Array(blocks.map((block) => block.flowPosition)),
                1,
            ),
        [blocks],
    );
    const blockDrifts = useMemo(
        () =>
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
        [blocks],
    );

    // A flat face mirrors exactly one environment direction, which renders
    // as one uniform color per face — a sticker, not a mirror. Tilting each
    // corner normal a few degrees makes every face sweep a gradient of the
    // environment across itself (Gouraud-interpolated normals), so the
    // shards read as polished metal while still looking axis-aligned.
    const blockGeometry = useMemo(() => {
        const geometry = new BoxGeometry(
            MERCURY_BLOCK_SIZE,
            MERCURY_BLOCK_SIZE,
            MERCURY_BLOCK_SIZE,
        );
        const normals = geometry.getAttribute("normal");
        const normal = new Vector3();
        const tangent = new Vector3();
        const bitangent = new Vector3();
        for (let index = 0; index < normals.count; index++) {
            normal.fromBufferAttribute(normals, index);
            tangent
                .crossVectors(normal, Math.abs(normal.y) > 0.9 ? X_AXIS : UP)
                .normalize();
            bitangent.crossVectors(normal, tangent);
            const jitter = 0.12; // radians of facet tilt
            tangent.multiplyScalar((seeded(index, 12.9898) - 0.5) * 2 * jitter);
            bitangent.multiplyScalar(
                (seeded(index, 78.233) - 0.5) * 2 * jitter,
            );
            normal.add(tangent).add(bitangent).normalize();
            normals.setXYZ(index, normal.x, normal.y, normal.z);
        }
        normals.needsUpdate = true;
        return geometry;
    }, []);

    // Assigned in a layout effect so the first frame the renderer draws
    // already carries the instanced attributes.
    useLayoutEffect(() => {
        blockGeometry.setAttribute("flowPosition", flowPositions);
        blockGeometry.setAttribute("blockDrift", blockDrifts);
    }, [blockGeometry, flowPositions, blockDrifts]);

    useEffect(() => () => blockGeometry.dispose(), [blockGeometry]);

    // One global cube capture, shared by every block: the shards reflect
    // the actual scene (the flowing ribbon, the background, the capture-only
    // light planes on layer 1) instead of every block replaying the same
    // static studio stripe. Half-float so the layer-1 planes can run hot.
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
        // The six internal capture cameras share this layers object.
        camera.layers.enable(1);
        return camera;
    }, [cubeTarget]);
    const clusterCenter = useMemo(() => {
        const center = new Vector3();
        for (const block of blocks) center.add(block.position);
        return center.divideScalar(Math.max(1, blocks.length));
    }, [blocks]);
    // Hot bands that ride along with the capture point so they always sit in
    // the front faces' mirror corridor (local azimuth 0, the axis-aligned
    // +z normal). Layer 1: only the capture cameras see them. Two bright
    // bands at azimuth -20 and +10 degrees flank a dark backdrop plane that
    // fills the gap between them; without it the beige scene background
    // would fill the gap with more flat brightness. Each shard's ±7-degree
    // normal jitter then samples a different phase of the bright-dark-bright
    // pattern instead of every block matching the last.
    const captureLights = useMemo(() => {
        const configs = [
            {
                offset: new Vector3(-4.1, 0, 11.28),
                size: [2.6, 6] as [number, number],
                color: new Color(1.3, 1.3, 1.25),
            },
            {
                offset: new Vector3(2.08, 0, 11.82),
                size: [2.6, 6] as [number, number],
                color: new Color(1.3, 1.3, 1.25),
            },
            {
                offset: new Vector3(0, 0, 20),
                size: [10, 12] as [number, number],
                color: new Color(0.02, 0.02, 0.022),
            },
        ];
        return configs.map(({ offset, size, color }) => {
            const mesh = new Mesh(
                new PlaneGeometry(...size),
                new MeshBasicMaterial({
                    color,
                    toneMapped: false,
                    side: DoubleSide,
                }),
            );
            mesh.layers.set(1);
            return { mesh, offset };
        });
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
    useFrame(() => {
        if (!mesh.current) return;
        // Six extra renders per capture; every fourth frame keeps the
        // reflections lively without costing the frame budget.
        if (captureTick.current++ % 4 !== 0) return;
        capturePosition
            .copy(clusterCenter)
            .applyMatrix4(mesh.current.matrixWorld);
        cubeCamera.position.copy(capturePosition);
        for (const { mesh: light, offset } of captureLights) {
            light.position.copy(clusterCenter).add(offset);
            light.lookAt(capturePosition);
        }
        // Out of its own reflection: capturing the blocks would feed the
        // capture back into itself every update.
        mesh.current.visible = false;
        cubeCamera.update(gl, scene);
        mesh.current.visible = true;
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
                facet normals and the low roughness carry the reflections. */}
                <meshStandardMaterial
                    color="#fff9ed"
                    metalness={1}
                    roughness={0.05}
                    envMap={cubeTarget.texture}
                    envMapIntensity={1.4}
                    wireframe={wireframe}
                    onBeforeCompile={configureFadeShader}
                    customProgramCacheKey={() => "mercury-blocks-v8"}
                />
                <meshDepthMaterial
                    attach="customDepthMaterial"
                    depthPacking={RGBADepthPacking}
                    onBeforeCompile={configureVertexShader}
                    customProgramCacheKey={() => "mercury-block-depth-v7"}
                />
            </instancedMesh>
            {captureLights.map(({ mesh: light }) => (
                <primitive key={light.uuid} object={light} />
            ))}
        </>
    );
}
