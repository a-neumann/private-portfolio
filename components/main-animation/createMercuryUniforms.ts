import { type IUniform, type Texture, Vector2, Vector3, Vector4 } from "three";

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
    return {
        uTime: { value: 0 },
        uBlockTime: { value: 0 },
        uBlocks: { value: 0 },
        uWave: { value: 0 },
        uBlockLife: { value: 0 },
        uPointer: { value: pointer },
        uDissolvePosition: { value: dissolvePosition },
        uDissolveStrength: { value: 1 },
        uDissolveSize: { value: 6 },
        uDissolveMask: { value: null },
        uResolution: { value: new Vector2(1, 1) },
        uPixelRatio: { value: 1 },
        uGrab: { value: new Vector3() },
        uPull: { value: new Vector3() },
        uTouch: { value: new Vector4() },
        uPullRadius: { value: 0 },
        uPullStretch: { value: 0 },
    };
}
