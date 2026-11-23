import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { ACESFilmicToneMapping, BackSide, DoubleSide } from "three";
import { css } from "../../styled-system/css";

const BACKGROUND = "#d2ccc1";

// Blend oval and capsule cross-sections for softly rounded rims and a real
// underside. Deformation and its surface normals are evaluated on the GPU.
const flowVertexShader = /* glsl */ `
    uniform float uTime;
    uniform float uFold;
    varying float vFlowPosition;

    vec3 flowCenter(float u) {
        float x = (u - 0.5) * 17.8;
        float t = uTime;
        float leftCurl = (x + 3.7) / 2.1;
        float middleCurl = (x - 0.5) / 2.3;
        float upperCurl = (x - 4.7) / 1.7;
        float y = 0.60 * x - 0.75
            + 2.0 * exp(-leftCurl * leftCurl)
            - 2.1 * exp(-middleCurl * middleCurl)
            + 0.7 * exp(-upperCurl * upperCurl);
        y += 0.16 * sin(x * 0.67 + t * 0.26)
            + 0.08 * sin(x * 1.2 + t * 0.19);
        float upperTurn = smoothstep(0.68, 1.0, u);
        return vec3(x - 1.2 * upperTurn, y + 1.3 * upperTurn,
            0.25 * sin(x * 0.6 + t * 0.16));
    }

    vec3 flowSurface(vec2 parameter) {
        float u = mix(parameter.x, 0.12 + parameter.x * 0.56, uFold);
        float x = (u - 0.5) * 17.8;
        float t = uTime;
        float angle = parameter.y * 6.28318530718;
        float rim = cos(angle);
        const float roundness = 0.5;
        float roundedAcross = 2.0 * smoothstep(-0.6, 0.6, rim) - 1.0;
        float across = mix(rim, roundedAcross, roundness);
        vec3 center = flowCenter(u);
        center.y -= uFold * 0.95 * sin(parameter.x * 3.14159265);
        center.z += uFold * 0.35;
        vec3 tangent = normalize(flowCenter(u + 0.0003) - flowCenter(u - 0.0003));
        vec3 sideways = normalize(vec3(-tangent.y, tangent.x, 0.0));
        vec3 depth = normalize(cross(tangent, sideways));

        float envelope = pow(max(sin(clamp(parameter.x, 0.0, 1.0) * 3.14159265), 0.0), 0.65);
        float width = (1.34 + 0.24 * sin(x * 0.72 - 0.5)) * envelope + 0.025;
        width *= mix(1.0, 0.62, uFold);
        width *= 1.0 - 0.16 * exp(-((x + 3.7) * (x + 3.7)) / 2.0);
        float twist = 0.55 + uFold * 1.25 + 1.25 * sin(x * 0.56 + 0.9)
            + 0.28 * sin(x * 1.08 - 0.5)
            + 0.10 * sin(x * 0.83 + t * 0.21);
        vec3 crossAxis = sideways * cos(twist) + depth * sin(twist);
        vec3 foldAxis = -sideways * sin(twist) + depth * cos(twist);

        // Travelling waves move toward decreasing u: upper right to lower left.
        float wave = x * 1.45 + t * 0.34;
        float fold = width * (
            0.38 * across * across
            + 0.25 * sin(across * 3.8 + x * 0.65 + t * 0.18)
            + 0.045 * sin(wave + across * 4.0)
            + 0.055 * sin(across * 7.0 + x * 0.52 + t * 0.13) * pow(abs(across), 3.0)
        );
        float radius = min(width * 0.8,
            (0.10 + 0.26 * envelope) * mix(1.0, 0.75, uFold));
        float lateral = mix(width * rim,
            (width - radius) * roundedAcross + radius * rim, roundness);
        float thickness = mix(
            (0.025 + 0.28 * envelope) * mix(1.0, 0.75, uFold),
            radius, roundness) * sin(angle);
        return center + crossAxis * lateral + foldAxis * (fold + thickness);
    }
`;

function MercuryFlow({ fold = false }: { fold?: boolean }) {
    const time = useMemo(() => ({ value: 0 }), []);
    const reducedMotion = useRef(false);
    const { viewport } = useThree();
    const portrait = viewport.width < viewport.height * 0.8;
    const rotation = portrait ? 0.55 : 0;
    const scale = portrait
        ? Math.min(viewport.width / 11.8, viewport.height / 18)
        : Math.min(viewport.width / 17.6, viewport.height / 11.3);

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

    useFrame((_, delta) => {
        if (!reducedMotion.current) {
            time.value += Math.min(delta, 0.05);
        }
    });

    return (
        <mesh scale={scale} rotation={[0, 0, rotation]} frustumCulled={false}>
            <planeGeometry args={[1, 1, fold ? 160 : 256, 48]} />
            <meshPhysicalMaterial
                color="#fff0d6"
                metalness={1}
                roughness={0.04}
                clearcoat={1}
                clearcoatRoughness={0.03}
                envMapIntensity={2.2}
                side={DoubleSide}
                onBeforeCompile={(shader) => {
                    shader.uniforms.uTime = time;
                    shader.uniforms.uFold = { value: fold ? 1 : 0 };
                    shader.vertexShader =
                        flowVertexShader + shader.vertexShader;
                    shader.vertexShader = shader.vertexShader.replace(
                        "#include <beginnormal_vertex>",
                        /* glsl */ `
                            vec3 along = flowSurface(uv + vec2(0.0003, 0.0))
                                - flowSurface(uv - vec2(0.0003, 0.0));
                            vec3 across = flowSurface(uv + vec2(0.0, 0.0003))
                                - flowSurface(uv - vec2(0.0, 0.0003));
                            vec3 objectNormal = normalize(cross(along, across));
                        `,
                    );
                    shader.vertexShader = shader.vertexShader.replace(
                        "#include <begin_vertex>",
                        "vec3 transformed = flowSurface(uv); vFlowPosition = uv.x;",
                    );
                    shader.fragmentShader =
                        "varying float vFlowPosition;\n" +
                        shader.fragmentShader;
                    // Blend after tone mapping / color conversion so the tips
                    // disappear into the exact CSS background without alpha seams.
                    shader.fragmentShader = shader.fragmentShader.replace(
                        "#include <dithering_fragment>",
                        /* glsl */ `
                            #include <dithering_fragment>
                            float fade = smoothstep(0.015, 0.18, vFlowPosition)
                                * (1.0 - smoothstep(0.81, 0.985, vFlowPosition));
                            vec3 backgroundColor = vec3(210.0, 204.0, 193.0) / 255.0;
                            // Preserve the warm hue without capping the silver
                            // highlights at the background's darker brightness.
                            vec3 reflectionColor = gl_FragColor.rgb
                                * (backgroundColor / backgroundColor.r);
                            gl_FragColor.rgb = mix(backgroundColor, reflectionColor, fade);
                        `,
                    );
                }}
                customProgramCacheKey={() => "mercury-flow-v1"}
            />
        </mesh>
    );
}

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
                orthographic
                camera={{ position: [0, 0, 20], zoom: 70, near: 0.1, far: 100 }}
                dpr={[1, 2]}
                gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
                aria-label="Slowly flowing liquid mercury, curling from the upper right to the lower left"
            >
                <color attach="background" args={[BACKGROUND]} />
                <ambientLight color={BACKGROUND} intensity={0.5} />
                <Suspense fallback={null}>
                    {/* CC0 studio by Greg Zaal: https://polyhaven.com/a/studio_small_03 */}
                    <Environment
                        files="/environments/studio_small_03_2k.hdr"
                        environmentRotation={[0, 0.8, 0]}
                        resolution={1024}
                        frames={1}
                    >
                        <mesh scale={50}>
                            <sphereGeometry args={[1, 32, 16]} />
                            <meshBasicMaterial
                                color="#e4cda5"
                                side={BackSide}
                                transparent
                                opacity={0.06}
                                depthWrite={false}
                            />
                        </mesh>
                        <Lightformer
                            position={[-3, 5, 4]}
                            target={[0, 0, 0]}
                            scale={[7, 1.6]}
                            color="#fff3dc"
                            intensity={7}
                        />
                        <Lightformer
                            position={[4, -3, 2]}
                            target={[0, 0, 0]}
                            scale={[3, 6]}
                            color="#e9bc79"
                            intensity={3.3}
                        />
                        <Lightformer
                            position={[-5, -1, -4]}
                            target={[0, 0, 0]}
                            scale={[0.8, 8]}
                            color="#fffaf0"
                            intensity={6.5}
                        />
                        <Lightformer
                            position={[1, 4, -6]}
                            target={[0, 0, 0]}
                            scale={[0.35, 9]}
                            color="#fff9ec"
                            intensity={10}
                        />
                        {[-2.4, 0, 2.4].map((height) => (
                            <Lightformer
                                key={height}
                                position={[5, height, 5]}
                                target={[0, 0, 0]}
                                scale={[1.8, 1.3]}
                                color="#fffaf0"
                                intensity={6}
                            />
                        ))}
                    </Environment>
                    <MercuryFlow />
                    <MercuryFlow fold />
                </Suspense>
            </Canvas>
        </main>
    );
}
