import { useLayoutEffect, useMemo, useRef } from "react";
import {
    Color,
    RGBADepthPacking,
    type MeshStandardMaterial,
    InstancedBufferAttribute,
    Matrix4,
    type InstancedMesh,
    type IUniform,
} from "three";
import createMercuryBlocks from "./createMercuryBlocks";
import type { MercuryVolume } from "./createMercuryVolume";
import {
    MERCURY_BLOCK_SIZE,
    mercuryBlockVertexShader,
    mercuryBlockPositionShader,
} from "./mercuryShaders";

type Props = {
    volume: MercuryVolume;
    time: IUniform<number>;
    transition: IUniform<number>;
    wave: IUniform<number>;
    twist: number;
    wireframe: boolean;
};

export default function MercuryBlocks({
    volume,
    time,
    transition,
    wave,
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

    useLayoutEffect(() => {
        if (!mesh.current) return;
        const matrix = new Matrix4();
        const color = new Color();
        for (let index = 0; index < blocks.length; index++) {
            matrix.makeTranslation(blocks[index].position);
            mesh.current.setMatrixAt(index, matrix);
            const noise = Math.sin(index * 127.1) * 43758.5453;
            color
                .setRGB(1, 1, 1)
                .multiplyScalar(0.68 + 0.32 * (noise - Math.floor(noise)));
            mesh.current.setColorAt(index, color);
        }
        mesh.current.instanceMatrix.needsUpdate = true;
        if (mesh.current.instanceColor)
            mesh.current.instanceColor.needsUpdate = true;
    }, [blocks]);

    function configureVertexShader(
        shader: Parameters<MeshStandardMaterial["onBeforeCompile"]>[0],
    ) {
        shader.uniforms.uTime = time;
        shader.uniforms.uBlocks = transition;
        shader.uniforms.uWave = wave;
        shader.vertexShader = mercuryBlockVertexShader + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
            "#include <begin_vertex>",
            mercuryBlockPositionShader,
        );
    }

    return (
        <instancedMesh
            ref={mesh}
            args={[undefined, undefined, blocks.length]}
            frustumCulled={false}
            castShadow
            receiveShadow
        >
            <boxGeometry
                args={[
                    MERCURY_BLOCK_SIZE,
                    MERCURY_BLOCK_SIZE,
                    MERCURY_BLOCK_SIZE,
                ]}
            >
                <primitive
                    object={flowPositions}
                    attach="attributes-flowPosition"
                />
            </boxGeometry>
            <meshStandardMaterial
                color="#c3bdae"
                metalness={0.45}
                roughness={0.42}
                envMapIntensity={0.9}
                wireframe={wireframe}
                onBeforeCompile={(shader) => {
                    configureVertexShader(shader);
                    shader.fragmentShader =
                        "varying float vBlockPhase;\n" + shader.fragmentShader;
                    shader.fragmentShader = shader.fragmentShader.replace(
                        "#include <roughnessmap_fragment>",
                        "#include <roughnessmap_fragment>\nroughnessFactor = mix(0.09, 0.48, vBlockPhase);",
                    );
                    shader.fragmentShader = shader.fragmentShader.replace(
                        "#include <metalnessmap_fragment>",
                        "#include <metalnessmap_fragment>\nmetalnessFactor = mix(1.0, 0.35, vBlockPhase);",
                    );
                }}
                customProgramCacheKey={() => "mercury-blocks-v1"}
            />
            <meshDepthMaterial
                attach="customDepthMaterial"
                depthPacking={RGBADepthPacking}
                onBeforeCompile={configureVertexShader}
                customProgramCacheKey={() => "mercury-block-depth-v1"}
            />
        </instancedMesh>
    );
}
