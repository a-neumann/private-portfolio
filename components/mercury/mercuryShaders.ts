import { MERCURY_TRANSITION_BOUNDS } from "./mercuryTransition";

export const MERCURY_BACKGROUND = "#d2ccc1";
export const MERCURY_BLOCK_SIZE = 0.32;

// Both renderers evaluate these functions in the same resting coordinates.
// The transition stays attached to the moving volume rather than screen space.
const { alongStart, alongEnd, side, height } = MERCURY_TRANSITION_BOUNDS;

export const mercurySharedShader = /* glsl */ `
    uniform float uTime;
    uniform float uBlocks;
    uniform float uWave;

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
    varying float vBlockPhase;
    ${mercurySharedShader}
`;

export const mercuryBlockPositionShader = /* glsl */ `
    vec3 anchor = instanceMatrix[3].xyz;
    float phase = mercuryTransition(anchor, flowPosition);
    float threshold = mercuryCellThreshold(anchor);
    float emergence = smoothstep(max(0.02, threshold - 0.24), threshold - 0.02, phase);
    vBlockPhase = emergence;
    vec3 transformed = position * emergence * 0.985
        + deformMercury(anchor, flowPosition) - anchor;
`;
