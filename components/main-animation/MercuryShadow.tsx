import { useFBO } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, type RefObject } from "react";
import {
    Color,
    DoubleSide,
    Mesh,
    Scene,
    ShaderMaterial,
    UnsignedByteType,
    Vector2,
    type BufferGeometry,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import type { MercuryUniforms } from "./createMercuryUniforms";
import colorPalette from "../../pages/index/colorPalette";
import {
    mercuryShadowFragmentShader,
    mercuryShadowVertexShader,
} from "./mercuryShaders";

const screenVertexShader = /* glsl */ `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        // Behind all scene geometry, independent of the flow group's transform.
        gl_Position = vec4(position.xy, 0.9999, 1.0);
    }
`;

const blurFragmentShader = /* glsl */ `
    uniform sampler2D uMask;
    uniform vec2 uDirection;
    varying vec2 vUv;
    void main() {
        vec2 coverage = vec2(0.0);
        float total = 0.0;
        for (int i = -8; i <= 8; i++) {
            float weight = exp(-float(i * i) / 18.0);
            vec2 uv = vUv + uDirection * float(i);
            float inside = step(0.0, uv.x) * step(uv.x, 1.0)
                * step(0.0, uv.y) * step(uv.y, 1.0);
            coverage += texture2D(uMask, uv).rg * weight * inside;
            total += weight;
        }
        gl_FragColor = vec4(coverage / total, 0.0, 1.0);
    }
`;

const dotsFragmentShader = /* glsl */ `
    uniform sampler2D uMask;
    uniform vec3 uColor;
    uniform vec2 uResolution;
    uniform vec2 uOffset;
    uniform float uSpacing;
    uniform float uOpacity;
    varying vec2 vUv;

    float hash(vec2 cell) {
        return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
        vec2 pixel = vUv * uResolution;
        vec2 cell = floor(pixel / uSpacing);
        vec2 center = (cell + 0.5) * uSpacing;
        // Sample once per dot: its whole disk has one alpha, so a moving mask
        // never slices it into a crescent. The grid itself stays perfectly still.
        vec2 maskUv = (center - uOffset) / uResolution;
        float inside = step(0.0, maskUv.x) * step(maskUv.x, 1.0)
            * step(0.0, maskUv.y) * step(maskUv.y, 1.0);
        float coverage = texture2D(uMask, maskUv).r * inside;
        float radius = uSpacing * 0.19;
        float distanceToCenter = length(pixel - center);
        float antialias = max(fwidth(distanceToCenter), 0.35);
        float disk = 1.0 - smoothstep(radius - antialias * 0.5,
            radius + antialias * 0.5, distanceToCenter);
        // Only opacity varies: every dot keeps the same position and radius.
        float variation = mix(0.35, 1.0, hash(cell));
        float alpha = disk * coverage * variation * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
        #include <colorspace_fragment>
    }
`;

type Props = {
    source: RefObject<Mesh | null>;
    geometry: BufferGeometry;
    uniforms: MercuryUniforms;
    opacity?: number;
    softness?: number;
    spacing?: number;
    offset?: number;
};

/** A screen-aligned dot lattice, revealed by a blurred live silhouette. */
export default function MercuryShadow({
    source,
    geometry,
    uniforms,
    opacity = 0.8,
    softness = 22,
    spacing = 5,
    offset = 28,
}: Props) {
    const { size } = useThree();
    // Coverage is deliberately lower resolution; the final dots stay sharp at
    // the canvas's full resolution. No point cloud or per-dot objects are needed.
    const ratio = Math.min(0.5, 768 / Math.max(size.width, size.height));
    const width = Math.max(1, Math.ceil(size.width * ratio));
    const height = Math.max(1, Math.ceil(size.height * ratio));
    const mask = useFBO(width, height, { type: UnsignedByteType });
    const horizontal = useFBO(width, height, {
        type: UnsignedByteType,
        depthBuffer: false,
    });
    const blurred = useFBO(width, height, {
        type: UnsignedByteType,
        depthBuffer: false,
    });

    const resources = useMemo(() => {
        const silhouette = new ShaderMaterial({
            uniforms: { ...uniforms },
            vertexShader: mercuryShadowVertexShader,
            fragmentShader: mercuryShadowFragmentShader,
            side: DoubleSide,
            toneMapped: false,
        });
        const mesh = new Mesh(geometry, silhouette);
        mesh.matrixAutoUpdate = false;
        mesh.frustumCulled = false;
        const scene = new Scene();
        scene.add(mesh);
        const blur = new ShaderMaterial({
            uniforms: {
                uMask: { value: mask.texture },
                uDirection: { value: new Vector2() },
            },
            vertexShader: screenVertexShader,
            fragmentShader: blurFragmentShader,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
        });
        const quad = new FullScreenQuad(blur);
        const dots = new ShaderMaterial({
            uniforms: {
                uColor: { value: new Color(colorPalette.mercuryShadow) },
                uMask: { value: blurred.texture },
                uResolution: { value: new Vector2() },
                uOffset: { value: new Vector2() },
                uSpacing: { value: spacing },
                uOpacity: { value: opacity },
            },
            vertexShader: screenVertexShader,
            fragmentShader: dotsFragmentShader,
            transparent: true,
            depthTest: true,
            depthWrite: false,
            toneMapped: false,
        });
        return {
            scene,
            mesh,
            silhouette,
            blur,
            quad,
            dots,
            clearColor: new Color(),
        };
    }, [geometry, uniforms, mask, blurred]);

    useEffect(
        () => () => {
            resources.silhouette.dispose();
            resources.blur.dispose();
            resources.dots.dispose();
            resources.quad.dispose();
            // The visible flow owns geometry; the mask only borrows it.
        },
        [resources],
    );

    useFrame(({ gl, camera }) => {
        resources.dots.uniforms.uResolution.value.set(size.width, size.height);
        resources.dots.uniforms.uOffset.value.set(-offset, -offset * 0.65);
        resources.dots.uniforms.uSpacing.value = spacing;
        resources.dots.uniforms.uOpacity.value = opacity;
        // R remains the unchanged dot-shadow coverage; G carries the moving
        // dissolve band. Reuse the same capture and blur for both effects.
        uniforms.uDissolveMask.value = blurred.texture;
        uniforms.uResolution.value.set(size.width, size.height);
        uniforms.uPixelRatio.value = gl.getPixelRatio();
        if (
            !source.current ||
            (opacity <= 0 && uniforms.uDissolveStrength.value <= 0)
        )
            return;
        source.current.updateWorldMatrix(true, false);
        resources.mesh.matrix.copy(source.current.matrixWorld);

        const target = gl.getRenderTarget();
        gl.getClearColor(resources.clearColor);
        const clearAlpha = gl.getClearAlpha();
        const autoClear = gl.autoClear;
        const xrEnabled = gl.xr.enabled;
        const shadowAutoUpdate = gl.shadowMap.autoUpdate;
        try {
            gl.xr.enabled = false;
            gl.shadowMap.autoUpdate = false;
            gl.autoClear = true;
            gl.setClearColor(0x000000, 1);
            gl.setRenderTarget(mask);
            gl.render(resources.scene, camera);
            resources.blur.uniforms.uMask.value = mask.texture;
            resources.blur.uniforms.uDirection.value.set(
                softness / (4 * size.width),
                0,
            );
            gl.setRenderTarget(horizontal);
            resources.quad.render(gl);
            resources.blur.uniforms.uMask.value = horizontal.texture;
            resources.blur.uniforms.uDirection.value.set(
                0,
                softness / (4 * size.height),
            );
            gl.setRenderTarget(blurred);
            resources.quad.render(gl);
        } finally {
            gl.setRenderTarget(target);
            gl.setClearColor(resources.clearColor, clearAlpha);
            gl.autoClear = autoClear;
            gl.xr.enabled = xrEnabled;
            gl.shadowMap.autoUpdate = shadowAutoUpdate;
        }
    });

    return (
        <mesh frustumCulled={false} renderOrder={-1} material={resources.dots}>
            <planeGeometry args={[2, 2]} />
        </mesh>
    );
}
