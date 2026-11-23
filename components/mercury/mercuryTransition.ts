import { MathUtils, type Vector3 } from "three";

// Rest-space bounds shared by CPU occupancy filtering and both GPU materials.
export const MERCURY_TRANSITION_BOUNDS = {
    alongStart: [0.58, 0.7],
    alongEnd: [0.8, 0.9],
    side: [2.8, 4.6],
    height: [0.8, 3.0],
} as const;

export default function mercuryTransition(position: Vector3, u: number) {
    const { alongStart, alongEnd, side, height } = MERCURY_TRANSITION_BOUNDS;
    return (
        MathUtils.smoothstep(u, ...alongStart) *
        (1 - MathUtils.smoothstep(u, ...alongEnd)) *
        MathUtils.smoothstep(position.x, ...side) *
        (1 - MathUtils.smoothstep(position.y, ...height))
    );
}
