import { type IUniform, type Texture, Vector2, Vector3, Vector4 } from "three";
import createMercurySettings from "./createMercurySettings";

/**
 * Every uniform the mercury shaders declare, in one object.
 *
 * The ribbon and the block field compile against the same set, so the whole
 * object is handed to each material rather than one uniform at a time: a
 * uniform cannot end up wired into the visible material and forgotten in the
 * depth one, which is the kind of drift ten loose refs invited. The frame loops
 * write through to these same objects, since compiled materials keep the
 * uniform objects they were handed.
 */
export type MercuryUniforms = {
    uTime: IUniform<number>;
    uBlockTime: IUniform<number>;
    uBlocks: IUniform<number>;
    uWave: IUniform<number>;
    uBlockLife: IUniform<number>;
    uPointer: IUniform<Vector3>;
    uDissolvePosition: IUniform<number>;
    uDissolveStrength: IUniform<number>;
    uDissolveSize: IUniform<number>;
    uDissolveMask: IUniform<Texture | null>;
    uResolution: IUniform<Vector2>;
    uPixelRatio: IUniform<number>;
    uGrab: IUniform<Vector3>;
    uPull: IUniform<Vector3>;
    uTouch: IUniform<Vector4>;
    uPullRadius: IUniform<number>;
    uPullStretch: IUniform<number>;
};

/**
 * Build the set. The pointer arrives already placed at the top of the idle
 * sweep, so the first frame shows the spawn focus where its cycle begins rather
 * than at the origin.
 */
export default function createMercuryUniforms(
    pointer: Vector3,
    dissolvePosition: number,
): MercuryUniforms {
    const settings = createMercurySettings();
    return {
        uTime: { value: 0 },
        uBlockTime: { value: 0 },
        uBlocks: { value: settings.blockDensity },
        uWave: { value: settings.waveAmp },
        uBlockLife: { value: settings.blockLife },
        uPointer: { value: pointer },
        uDissolvePosition: { value: dissolvePosition },
        uDissolveStrength: { value: settings.dissolveStrength },
        uDissolveSize: { value: settings.dissolveSize },
        uDissolveMask: { value: null },
        uResolution: { value: new Vector2(1, 1) },
        uPixelRatio: { value: 1 },
        uGrab: { value: new Vector3() },
        uPull: { value: new Vector3() },
        uTouch: { value: new Vector4() },
        uPullRadius: { value: settings.pullRadius },
        uPullStretch: { value: settings.pullStretch },
    };
}
