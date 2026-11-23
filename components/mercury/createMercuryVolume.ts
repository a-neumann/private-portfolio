import { CubicInterpolant, MathUtils, Vector3 } from "three";

type MercurySection = {
    u: number;
    center: [number, number, number];
    widths: [number, number];
    roll: number;
    thickness: number;
    bowl: number;
    ridges: [number, number];
    curl: number;
};

// Independent sections describe the resting volume: a broad lower pocket,
// a gathered neck, and the taller upper curl. Dimensions are in scene units.
const sections: MercurySection[] = [
    {
        u: 0,
        center: [-9, -5.3, 0],
        widths: [0.5, 0.6],
        roll: -0.4,
        thickness: 0.09,
        bowl: 0,
        ridges: [0, 0],
        curl: 0,
    },
    {
        u: 0.05,
        center: [-7.95, -4.75, 0.05],
        widths: [0.62, 0.74],
        roll: -0.48,
        thickness: 0.12,
        bowl: 0.12,
        ridges: [0.1, 0.06],
        curl: -0.08,
    },
    {
        u: 0.12,
        center: [-6.7, -4.1, 0.1],
        widths: [0.65, 0.78],
        roll: -0.55,
        thickness: 0.13,
        bowl: 0.2,
        ridges: [0.15, 0.1],
        curl: -0.15,
    },
    {
        u: 0.26,
        center: [-4.2, -1.9, 0.1],
        widths: [1.65, 1.35],
        roll: -0.25,
        thickness: 0.22,
        bowl: 0.5,
        ridges: [0.65, 0.12],
        curl: 0.1,
    },
    {
        u: 0.38,
        center: [-1.8, -1.8, -0.25],
        widths: [1.7, 1.1],
        roll: 0.65,
        thickness: 0.23,
        bowl: 0.7,
        ridges: [0.9, 0.3],
        curl: 0.2,
    },
    {
        u: 0.5,
        center: [0.1, -2.65, 0.1],
        widths: [1.2, 0.85],
        roll: 1.35,
        thickness: 0.27,
        bowl: 0.2,
        ridges: [0.55, 0.45],
        curl: -0.25,
    },
    {
        u: 0.61,
        center: [2.15, -1.8, 0.3],
        widths: [1.5, 0.85],
        roll: 0.3,
        thickness: 0.24,
        bowl: 0.65,
        ridges: [0.3, 0.7],
        curl: 0.15,
    },
    {
        u: 0.73,
        center: [3.95, 0.45, 0],
        widths: [1.35, 1.6],
        roll: -0.65,
        thickness: 0.55,
        bowl: 0.9,
        ridges: [0.2, 0.8],
        curl: -0.05,
    },
    {
        u: 0.84,
        center: [4.9, 3.1, -0.25],
        widths: [1.25, 0.95],
        roll: -0.2,
        thickness: 0.3,
        bowl: 0.7,
        ridges: [0.5, 0.1],
        curl: 0.1,
    },
    {
        u: 0.94,
        center: [6.4, 4.8, 0],
        widths: [0.42, 0.55],
        roll: 0.55,
        thickness: 0.1,
        bowl: 0.2,
        ridges: [0.1, 0.08],
        curl: 0,
    },
    {
        u: 1,
        center: [7.8, 5.85, 0],
        widths: [0.02, 0.02],
        roll: 0.8,
        thickness: 0.015,
        bowl: 0,
        ridges: [0, 0],
        curl: 0,
    },
];

export type MercuryVolume = ReturnType<typeof createMercuryVolume>;

// Where the pointer parks itself when no cursor is over the flow: near the
// head of the ribbon, so the resting block field hugs the upper end.
export const POINTER_HOME_U = 0.93;

export default function createMercuryVolume() {
    // Mutable resting-shape parameters. Consumers write to these and then
    // rebuild the geometry and blocks, which keeps dev-control drags cheap.
    const params = { twist: 0 };
    const values = sections.flatMap((section) => [
        ...section.center,
        ...section.widths,
        section.roll,
        section.thickness,
        section.bowl,
        ...section.ridges,
        section.curl,
    ]);
    const curve = new CubicInterpolant(
        new Float32Array(sections.map((section) => section.u)),
        new Float32Array(values),
        11,
    );
    const before = new Vector3();
    const after = new Vector3();
    const tangent = new Vector3();
    const sideways = new Vector3();
    const depth = new Vector3();
    const crossAxis = new Vector3();
    const foldAxis = new Vector3();
    const top = new Vector3();
    const bottom = new Vector3();
    const twistOffset = new Vector3();

    // Rodrigues rotation of `vector` around the unit `axis`.
    function rotateAroundAxis(vector: Vector3, axis: Vector3, angle: number) {
        const cosine = Math.cos(angle);
        const sine = Math.sin(angle);
        const along = axis.dot(vector);
        twistOffset.crossVectors(axis, vector).multiplyScalar(sine);
        vector
            .multiplyScalar(cosine)
            .addScaledVector(axis, along * (1 - cosine))
            .add(twistOffset);
    }

    function sampleSurface(u: number, angle: number, target: Vector3) {
        u = MathUtils.clamp(u, 0, 1);
        const previous = curve.evaluate(Math.max(0, u - 0.0005));
        before.set(previous[0], previous[1], previous[2]);
        const next = curve.evaluate(Math.min(1, u + 0.0005));
        after.set(next[0], next[1], next[2]);
        tangent.subVectors(after, before).normalize();
        sideways.set(-tangent.y, tangent.x, 0).normalize();
        depth.crossVectors(tangent, sideways).normalize();
        const section = curve.evaluate(u);
        const roll = section[5];
        crossAxis
            .copy(sideways)
            .multiplyScalar(Math.cos(roll))
            .addScaledVector(depth, Math.sin(roll));
        foldAxis
            .copy(sideways)
            .multiplyScalar(-Math.sin(roll))
            .addScaledVector(depth, Math.cos(roll));
        if (params.twist !== 0) {
            const twistAngle = params.twist * u * Math.PI * 2;
            rotateAroundAxis(crossAxis, tangent, twistAngle);
            rotateAroundAxis(foldAxis, tangent, twistAngle);
        }

        const rim = Math.cos(angle);
        const roundedAcross = 2 * MathUtils.smoothstep(rim, -0.6, 0.6) - 1;
        const across = MathUtils.lerp(rim, roundedAcross, 0.5);
        const width = Math.max(
            0.02,
            MathUtils.lerp(section[3], section[4], (across + 1) / 2),
        );
        const radius = Math.min(width * 0.6, Math.max(0.015, section[6]));
        const lateral = MathUtils.lerp(
            width * rim,
            (width - radius) * roundedAcross + radius * rim,
            0.5,
        );
        const leftRidge = (across + 0.5) / 0.27;
        const rightRidge = (across - 0.45) / 0.32;
        const fold =
            section[7] * (across * across - 1) +
            section[8] * Math.exp(-leftRidge * leftRidge) +
            section[9] * Math.exp(-rightRidge * rightRidge) +
            section[10] * across * across * across;
        return target
            .set(section[0], section[1], section[2])
            .addScaledVector(crossAxis, lateral)
            .addScaledVector(foldAxis, fold + radius * Math.sin(angle));
    }

    // The same solid is sampled for the visible surface and block occupancy.
    // Across and depth are normalized coordinates within each cross-section.
    function sampleInterior(
        u: number,
        across: number,
        depth: number,
        target: Vector3,
    ) {
        const angle = Math.acos(MathUtils.clamp(across, -1, 1));
        sampleSurface(u, angle, top);
        sampleSurface(u, Math.PI * 2 - angle, bottom);
        return target
            .copy(bottom)
            .lerp(top, (MathUtils.clamp(depth, -1, 1) + 1) / 2);
    }

    // Resting centerline point at flow position u, used to derive the
    // outward direction blocks drift along when they leave the volume.
    function sampleCenter(u: number, target: Vector3) {
        const section = curve.evaluate(MathUtils.clamp(u, 0, 1));
        return target.set(section[0], section[1], section[2]);
    }

    return { sampleSurface, sampleInterior, sampleCenter, params };
}
