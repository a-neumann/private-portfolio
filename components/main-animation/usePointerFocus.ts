import { useFrame } from "@react-three/fiber";
import { damp3 } from "maath/easing";
import { useEffect, useRef, type RefObject } from "react";
import { type IUniform, Object3D, Vector3 } from "three";
import {
    POINTER_SWEEP_BOTTOM_U,
    POINTER_SWEEP_TOP_U,
    type MercuryVolume,
} from "./createMercuryVolume";
import useFlowPlaneProbe from "./useFlowPlaneProbe";

// How fast the focus tracks the cursor while it hovers the flow. The ease back
// to the sweep has its own (tunable, slower) speed instead.
const POINTER_FOLLOW_SPEED = 5;
// Raw pointer events arrive jittery, so the raycast is only resampled on this
// cadence; the easing below still runs every frame toward the last sample,
// which smooths the noise out entirely.
const POINTER_SAMPLE_INTERVAL = 0.3;
// Seconds for the idle focus to travel down the ribbon and back.
const POINTER_SWEEP_PERIOD = 22;
// Curve-space separation, independent of the origin's speed.
export const DISSOLVE_SPACING = 0.24;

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

// Where in the cycle the focus would have to sit to be where it already is.
// Letting go resumes the sweep from there, instead of sliding the whole length
// of the ribbon to catch up with whatever phase the cursor interrupted.
function resumePhase(volume: MercuryVolume, point: Vector3) {
    let nearest = 0;
    let closest = Infinity;
    volume.centers.forEach((center, index) => {
        const distance = point.distanceToSquared(center);
        if (distance >= closest) return;
        closest = distance;
        nearest = index;
    });
    return sweepPhase(nearest / (volume.centers.length - 1));
}

/**
 * The spawn focus. The cursor is the only spawn region for the block field and
 * the holes it carves in the ribbon, so wherever the pointer lands on the flow
 * becomes the one point the shaders gate around. Away from the ribbon the focus
 * walks the length of it on its own, and eases rather than jumps between the two
 * states, because a focus that teleports drags the whole cluster with it.
 */
export default function usePointerFocus({
    volume,
    reference,
    pointer,
    reducedMotion,
    resetSpeed,
    dissolvePosition,
}: {
    volume: MercuryVolume;
    // Object whose world transform carries the flow into volume space.
    reference: RefObject<Object3D | null>;
    pointer: IUniform<Vector3>;
    // Shared with the flow's own clock: while reduced motion is on, the focus
    // holds still instead of walking the ribbon on its own.
    reducedMotion: RefObject<boolean>;
    resetSpeed: number;
    dissolvePosition: IUniform<number>;
}) {
    const probe = useFlowPlaneProbe(reference);
    const hit = useRef(new Vector3()).current;
    // The throttled raycast result: the focus eases toward this fixed sample,
    // which is refreshed every POINTER_SAMPLE_INTERVAL seconds.
    const sample = useRef(POINTER_SAMPLE_INTERVAL);
    const target = useRef(
        volume.sampleCenter(POINTER_SWEEP_TOP_U, new Vector3()),
    ).current;
    const overFlow = useRef(false);
    // Position within the idle cycle: 0 at the top of the sweep, 0.5 at the
    // bottom, 1 back at the top.
    const phase = useRef(0);
    // R3F reports the pointer at the screen center before any real movement;
    // ignore it until the cursor has actually moved.
    const moved = useRef(false);
    const segment = useRef(new Vector3()).current;
    const relative = useRef(new Vector3()).current;

    useEffect(() => {
        const mark = () => {
            moved.current = true;
        };
        window.addEventListener("pointermove", mark);
        return () => window.removeEventListener("pointermove", mark);
    }, []);

    useFrame((state, delta) => {
        // Until the flow is mounted there is no transform to carry a hit back
        // into volume space, so the focus would ease toward a world position.
        if (!reference.current) return;
        sample.current -= delta;
        if (sample.current <= 0) {
            sample.current = POINTER_SAMPLE_INTERVAL;
            if (probe.atNdc(state.pointer, hit)) {
                const wasOverFlow = overFlow.current;
                overFlow.current = moved.current && volume.onFlow(hit);
                if (overFlow.current) target.copy(hit);
                else if (wasOverFlow)
                    phase.current = resumePhase(volume, pointer.value);
            }
        }
        if (!overFlow.current && !reducedMotion.current) {
            phase.current = (phase.current + delta / POINTER_SWEEP_PERIOD) % 1;
            volume.sampleCenter(sweepU(phase.current), target);
        }
        // SmoothDamp, whose omega is 2 / smoothTime, so the speed keeps its
        // meaning. Unlike the per-frame factor it replaces it is exact at any
        // frame rate, and it carries velocity across the follow/reset switch
        // instead of starting the ease from still every time.
        const speed = overFlow.current ? POINTER_FOLLOW_SPEED : resetSpeed;
        damp3(pointer.value, target, 2 / speed, delta);

        // Locate the eased block origin along the centerline so the dissolve
        // can keep a fixed separation, including while the pointer is parked.
        let closest = Infinity;
        let position = POINTER_SWEEP_TOP_U;
        for (let index = 0; index < volume.centers.length - 1; index++) {
            const start = volume.centers[index];
            segment.subVectors(volume.centers[index + 1], start);
            relative.subVectors(pointer.value, start);
            const along = Math.min(
                1,
                Math.max(
                    0,
                    relative.dot(segment) /
                        Math.max(segment.lengthSq(), 0.000001),
                ),
            );
            const distance = relative
                .addScaledVector(segment, -along)
                .lengthSq();
            if (distance >= closest) continue;
            closest = distance;
            position = (index + along) / (volume.centers.length - 1);
        }
        // The authored flow runs from high u (top right) to low u (bottom
        // left). Always trail on its high-u side, regardless of pointer travel.
        // The origin is already eased; another lag would let it overtake us.
        dissolvePosition.value = position + DISSOLVE_SPACING;
        // Leave the target unclamped: near an endpoint the band fades off the
        // ribbon instead of piling up against the blocks.
    }, -1);
}
