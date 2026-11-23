import { type MeshStandardMaterial } from "three";
import type { MercuryUniforms } from "./createMercuryUniforms";

export const MERCURY_BACKGROUND = "#d2ccc1";
export const MERCURY_BLOCK_SIZE = 0.32;

// The scene background belongs inside the shaders too: the ribbon fades into it
// at both ends of the flow, and departing blocks dull toward it rather than
// vanishing. Deriving the literal from the same hex the page paints with keeps
// the two from ever disagreeing.
const mercuryBackgroundColor = `vec3(${[1, 3, 5]
    .map((offset) =>
        Number.parseInt(MERCURY_BACKGROUND.slice(offset, offset + 2), 16),
    )
    .join(", ")}) / 255.0`;

const mercurySharedShader = /* glsl */ `
    uniform float uTime;
    uniform float uBlockTime;
    uniform float uBlocks;
    uniform float uWave;
    uniform float uBlockLife;
    uniform vec3 uPointer;
    // Touch response: the rest-space point the surface was grabbed at, how far
    // it is currently held out, and where the cursor is (xyz) with how much of
    // the hover swell it earns (w).
    uniform vec3 uGrab;
    uniform vec3 uPull;
    uniform vec4 uTouch;
    // Shape of the grip: how wide a region of the ribbon a grab owns, and how
    // far that region runs ahead of and behind the cursor.
    uniform float uPullRadius;
    uniform float uPullStretch;

    // A soft bulge anchored to a rest-space point and held out by an offset.
    // Distance is measured in a space squashed onto the offset axis, so the
    // bulge elongates in the direction it is being dragged instead of staying
    // a round dimple — that elongation is what reads as stretched metal rather
    // than a sphere shoved around. Below a threshold the offset direction is
    // meaningless (a sub-pixel drag would make the squash axis jitter), so the
    // falloff degenerates to a plain round one, which is what the hover swell
    // wants anyway.
    float mercuryGrip(
        vec3 point,
        vec3 anchor,
        vec3 offset,
        float radius,
        float stretch
    ) {
        float travel = length(offset);
        vec3 axis = travel > 0.05 ? offset / travel : vec3(0.0);
        vec3 direction = point - anchor;
        float along = dot(direction, axis);
        float across = length(direction - axis * along);
        // Only the along axis is squeezed, so a grab takes the sections ahead
        // of and behind it with it rather than leaving everything past the grip
        // where it was.
        float reach = sqrt(along * along * mix(1.0, 0.2, stretch) + across * across);
        return smoothstep(radius + travel * 0.8, 0.0, reach);
    }

    vec3 deformMercury(vec3 point, float u) {
        // Both grips are measured in rest space, before the wave moves the
        // point, so they stay anchored to the material they were placed on.
        point += uPull * mercuryGrip(point, uGrab, uPull, uPullRadius, uPullStretch);
        point.z += 0.07 * uTouch.w * mercuryGrip(point, uTouch.xyz, vec3(0.0), 1.7, 0.0);
        float envelope = sin(clamp(u, 0.0, 1.0) * 3.14159265);
        float wave = u * 17.0 + uTime * 0.20;
        point.x += envelope * 0.08 * uWave * sin(wave * 0.7 + point.z);
        point.y += envelope * 0.24 * uWave * sin(wave + point.x * 0.12);
        point.z += envelope * uWave * (
            0.35 * sin(wave + point.y * 0.6)
            + 0.12 * sin(u * 31.0 + uTime * 0.16 + point.x * 0.4)
        );
        return point;
    }

    // The single spawn control: blocks (and the holes they carve in the
    // ribbon) live inside a soft radius around the pointer. When the cursor
    // leaves the flow, uPointer eases back to its home near the head, so
    // the default field is just the pointer parked at the upper end.
    float pointerGate(vec3 point) {
        return smoothstep(3.0, 1.5, distance(point, uPointer));
    }

    float mercuryCellThreshold(vec3 point) {
        vec3 cell = floor(point / ${MERCURY_BLOCK_SIZE.toFixed(2)});
        float noise = fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
        return mix(0.18, 0.78, noise);
    }

    // Eternal per-block lifecycle: appear for uBlockLife seconds, a seeded
    // dwell at full size, a vanish of the same length that reverses the
    // appear, then a seeded gap before the next cycle. Runs on its own
    // clock (uBlockTime) so flowSpeed never scales the animation length.
    // uBlocks gates the share of blocks that participate (density).
    // The departing out-param reports whether the block is in its vanish
    // half, so the exit-only effects (drift away, lose metalness) never
    // touch appearing blocks, which simply grow in place as they always did.
    float blockLifecycle(vec3 anchor, out float departing) {
        vec3 cell = floor(anchor / ${MERCURY_BLOCK_SIZE.toFixed(2)});
        float phaseSeed = fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
        float periodSeed = fract(sin(dot(cell, vec3(269.5, 183.3, 421.1))) * 24634.6345);
        float densitySeed = fract(sin(dot(cell, vec3(91.7, 241.3, 63.9))) * 17346.327);
        departing = 0.0;
        if (densitySeed > uBlocks) return 0.0;
        float life = max(0.1, uBlockLife);
        float dwell = 0.5 + periodSeed * 2.5;
        float hidden = 0.5 + phaseSeed * 2.5;
        float period = 2.0 * life + dwell + hidden;
        float t = mod(uBlockTime + phaseSeed * period, period);
        float emergence = 0.0;
        if (t < life) {
            emergence = t / life;
        } else if (t < life + dwell) {
            emergence = 1.0;
        } else if (t < 2.0 * life + dwell) {
            emergence = 1.0 - (t - life - dwell) / life;
            departing = 1.0;
        }
        return smoothstep(0.0, 1.0, emergence);
    }

    float mercuryFade(float u) {
        return smoothstep(0.015, 0.16, u)
            * (1.0 - smoothstep(0.85, 0.985, u));
    }
`;

const mercurySurfaceVertexShader = /* glsl */ `
    attribute float flowPosition;
    attribute vec3 flowTangent;
    attribute vec3 flowBitangent;
    varying float vFlowPosition;
    varying vec3 vRestPosition;
    ${mercurySharedShader}
`;

const mercurySurfaceNormalShader = /* glsl */ `
    float stepSize = 0.0001;
    vec3 along = deformMercury(position + flowTangent * stepSize, flowPosition + stepSize)
        - deformMercury(position - flowTangent * stepSize, flowPosition - stepSize);
    vec3 across = deformMercury(position + flowBitangent * stepSize, flowPosition)
        - deformMercury(position - flowBitangent * stepSize, flowPosition);
    vec3 objectNormal = normalize(cross(across, along));
`;

const mercurySurfacePositionShader = /* glsl */ `
    vRestPosition = position;
    vFlowPosition = flowPosition;
    vec3 transformed = deformMercury(position, flowPosition);
`;

const mercurySurfaceFragmentShader = /* glsl */ `
    varying float vFlowPosition;
    varying vec3 vRestPosition;
    ${mercurySharedShader}
`;

const mercurySurfaceClipShader = /* glsl */ `
    float transition = uBlocks * pointerGate(vRestPosition);
    if (transition > mercuryCellThreshold(vRestPosition)) discard;
`;

const mercuryFadeShader = /* glsl */ `
    #include <dithering_fragment>
    vec3 mercuryBackgroundColor = ${mercuryBackgroundColor};
    gl_FragColor.rgb = mix(mercuryBackgroundColor, gl_FragColor.rgb, mercuryFade(vFlowPosition));
`;

const mercuryBlockVertexShader = /* glsl */ `
    attribute float flowPosition;
    attribute vec3 blockDrift;
    varying float vBlockFade;
    ${mercurySharedShader}
`;

const mercuryBlockPositionShader = /* glsl */ `
    vec3 anchor = instanceMatrix[3].xyz;
    float departing;
    float emergence = blockLifecycle(anchor, departing);
    // The pointer is the only spawn region: blocks live inside a soft radius
    // around uPointer, which rests near the head of the flow when no cursor
    // is over it. The gate only scales the emergence, so the lifecycle keeps
    // running underneath and blocks fade in/out instead of popping.
    emergence *= pointerGate(anchor);
    // Exit progress stays zero while the block appears or dwells, so those
    // halves are unchanged: grow in place, full metalness. Only the vanish
    // half carries the shard away from the ribbon along its seeded outward
    // direction and lets it dull into the background.
    float exit = departing * (1.0 - emergence);
    vBlockFade = 1.0 - exit;
    // The boxes stay axis-aligned; the deform offset below stays in
    // volume space because the instance matrices are translation-only.
    vec3 transformed = position * emergence * 0.985
        + deformMercury(anchor, flowPosition) - anchor
        + blockDrift * exit * 1.5;
`;

// Fragment-side companion: as a block leaves (vBlockFade -> 0) it loses its
// metalness and sharp reflections and takes on the scene background color,
// ending as a dull matte cube that nearly disappears into the backdrop.
const mercuryBlockFadeShader = /* glsl */ `
    varying float vBlockFade;
    const vec3 mercuryBackgroundColor = ${mercuryBackgroundColor};
`;

/** The shader object a material hands to `onBeforeCompile`. */
export type MercuryShader = Parameters<
    MeshStandardMaterial["onBeforeCompile"]
>[0];

/**
 * Hand the shared uniform objects to a material being compiled. Every mercury
 * material takes this, so a uniform cannot end up wired into the visible
 * material and forgotten in the depth one.
 */
export function applyMercuryUniforms(
    shader: MercuryShader,
    uniforms: MercuryUniforms,
) {
    for (const [name, uniform] of Object.entries(uniforms))
        shader.uniforms[name] = uniform;
}

/**
 * Compile a standard material into the flowing ribbon: the deform drives both
 * the position and the analytic normals, the block field punches holes through
 * the surface, and both ends of the flow fade into the background.
 */
export function patchMercurySurfaceShader(shader: MercuryShader) {
    shader.vertexShader = mercurySurfaceVertexShader + shader.vertexShader;
    shader.vertexShader = shader.vertexShader
        .replace("#include <beginnormal_vertex>", mercurySurfaceNormalShader)
        .replace("#include <begin_vertex>", mercurySurfacePositionShader);
    shader.fragmentShader =
        mercurySurfaceFragmentShader + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader
        .replace(
            "#include <clipping_planes_fragment>",
            "#include <clipping_planes_fragment>\n" + mercurySurfaceClipShader,
        )
        .replace("#include <dithering_fragment>", mercuryFadeShader);
}

/**
 * Compile a standard material into the block field. The depth material needs
 * only this: a shard that is fading still casts the shadow of its current
 * position, it just stops reading as metal.
 */
export function patchMercuryBlockShader(shader: MercuryShader) {
    shader.vertexShader = mercuryBlockVertexShader + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        mercuryBlockPositionShader,
    );
}

/**
 * As above, plus the exit: a departing block loses its metalness and sharp
 * reflections and takes on the background color, ending as a dull matte cube
 * that nearly disappears into it.
 */
export function patchMercuryBlockFadeShader(shader: MercuryShader) {
    patchMercuryBlockShader(shader);
    shader.fragmentShader = mercuryBlockFadeShader + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader
        .replace(
            "#include <color_fragment>",
            "#include <color_fragment>\n" +
                "diffuseColor.rgb = mix(mercuryBackgroundColor, diffuseColor.rgb, vBlockFade);",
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

// The graphic shadow uses the same deformation, but only needs silhouette
// coverage. It deliberately ignores block holes so the blurred field is calm.
export const mercuryShadowVertexShader = /* glsl */ `
    attribute float flowPosition;
    varying float vFlowPosition;
    ${mercurySharedShader}
    void main() {
        vFlowPosition = flowPosition;
        gl_Position = projectionMatrix * modelViewMatrix
            * vec4(deformMercury(position, flowPosition), 1.0);
    }
`;

export const mercuryShadowFragmentShader = /* glsl */ `
    varying float vFlowPosition;
    ${mercurySharedShader}
    void main() {
        gl_FragColor = vec4(vec3(mercuryFade(vFlowPosition)), 1.0);
    }
`;
