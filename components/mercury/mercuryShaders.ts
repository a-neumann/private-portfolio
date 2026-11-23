import { MERCURY_TRANSITION_BOUNDS } from "./mercuryTransition";

export const MERCURY_BACKGROUND = "#d2ccc1";
export const MERCURY_BLOCK_SIZE = 0.32;

// Both renderers evaluate these functions in the same resting coordinates.
// The transition stays attached to the moving volume rather than screen space.
const { alongStart, alongEnd, side, height } = MERCURY_TRANSITION_BOUNDS;

export const mercurySharedShader = /* glsl */ `
    uniform float uTime;
    uniform float uBlockTime;
    uniform float uBlocks;
    uniform float uWave;
    uniform float uBlockLife;

    vec3 deformMercury(vec3 point, float u) {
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

    float mercuryTransition(vec3 point, float u) {
        float along = smoothstep(${alongStart[0].toFixed(2)}, ${alongStart[1].toFixed(2)}, u)
            * (1.0 - smoothstep(${alongEnd[0].toFixed(2)}, ${alongEnd[1].toFixed(2)}, u));
        float side = smoothstep(${side[0].toFixed(2)}, ${side[1].toFixed(2)}, point.x);
        float height = 1.0 - smoothstep(${height[0].toFixed(2)}, ${height[1].toFixed(2)}, point.y);
        return uBlocks * along * side * height;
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

export const mercurySurfaceVertexShader = /* glsl */ `
    attribute float flowPosition;
    attribute vec3 flowTangent;
    attribute vec3 flowBitangent;
    varying float vFlowPosition;
    varying vec3 vRestPosition;
    ${mercurySharedShader}
`;

export const mercurySurfaceNormalShader = /* glsl */ `
    float stepSize = 0.0001;
    vec3 along = deformMercury(position + flowTangent * stepSize, flowPosition + stepSize)
        - deformMercury(position - flowTangent * stepSize, flowPosition - stepSize);
    vec3 across = deformMercury(position + flowBitangent * stepSize, flowPosition)
        - deformMercury(position - flowBitangent * stepSize, flowPosition);
    vec3 objectNormal = normalize(cross(across, along));
`;

export const mercurySurfacePositionShader = /* glsl */ `
    vRestPosition = position;
    vFlowPosition = flowPosition;
    vec3 transformed = deformMercury(position, flowPosition);
`;

export const mercurySurfaceFragmentShader = /* glsl */ `
    varying float vFlowPosition;
    varying vec3 vRestPosition;
    ${mercurySharedShader}
`;

export const mercurySurfaceClipShader = /* glsl */ `
    float transition = mercuryTransition(vRestPosition, vFlowPosition);
    if (transition > mercuryCellThreshold(vRestPosition)) discard;
`;

export const mercuryFadeShader = /* glsl */ `
    #include <dithering_fragment>
    vec3 backgroundColor = vec3(210.0, 204.0, 193.0) / 255.0;
    gl_FragColor.rgb = mix(backgroundColor, gl_FragColor.rgb, mercuryFade(vFlowPosition));
`;

export const mercuryBlockVertexShader = /* glsl */ `
    attribute float flowPosition;
    attribute vec3 blockDrift;
    varying float vBlockFade;
    ${mercurySharedShader}
`;

export const mercuryBlockPositionShader = /* glsl */ `
    vec3 anchor = instanceMatrix[3].xyz;
    float departing;
    float emergence = blockLifecycle(anchor, departing);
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
export const mercuryBlockFadeShader = /* glsl */ `
    varying float vBlockFade;
    const vec3 mercuryBlockBackgroundColor = vec3(210.0, 204.0, 193.0) / 255.0;
`;
