import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import type { MercuryVolume } from "./createMercuryVolume";

export default function createMercuryGeometry(
    volume: MercuryVolume,
    resolution: number,
) {
    const lengthSegments = Math.max(16, Math.round(256 * resolution));
    const ringSegments = Math.max(8, Math.round(64 * resolution));
    const positions: number[] = [];
    const flowPositions: number[] = [];
    const tangents: number[] = [];
    const bitangents: number[] = [];
    const indices: number[] = [];
    const position = new Vector3();
    const before = new Vector3();
    const after = new Vector3();
    const derivative = new Vector3();
    const step = 0.0001;

    for (let ring = 0; ring <= lengthSegments; ring++) {
        const u = ring / lengthSegments;
        for (let segment = 0; segment < ringSegments; segment++) {
            const angle = (segment / ringSegments) * Math.PI * 2;
            volume.sampleSurface(u, angle, position);
            positions.push(...position.toArray());
            flowPositions.push(u);
            const previousU = Math.max(0, u - step);
            const nextU = Math.min(1, u + step);
            volume.sampleSurface(previousU, angle, before);
            volume.sampleSurface(nextU, angle, after);
            derivative
                .subVectors(after, before)
                .divideScalar(nextU - previousU);
            tangents.push(...derivative.toArray());
            volume.sampleSurface(u, angle - step, before);
            volume.sampleSurface(u, angle + step, after);
            derivative.subVectors(after, before).divideScalar(2 * step);
            bitangents.push(...derivative.toArray());
            if (ring < lengthSegments) {
                const a = ring * ringSegments + segment;
                const b = ring * ringSegments + ((segment + 1) % ringSegments);
                const c = a + ringSegments;
                const d = b + ringSegments;
                indices.push(a, b, c, b, d, c);
            }
        }
    }

    // Cap both ends with shared ring vertices: every edge has two faces.
    for (const u of [0, 1]) {
        volume.sampleInterior(u, 0, 0, position);
        const cap = positions.length / 3;
        positions.push(...position.toArray());
        flowPositions.push(u);
        tangents.push(1, 0, 0);
        bitangents.push(0, 1, 0);
        const offset = u * lengthSegments * ringSegments;
        for (let segment = 0; segment < ringSegments; segment++) {
            const a = offset + segment;
            const b = offset + ((segment + 1) % ringSegments);
            indices.push(...(u === 0 ? [cap, b, a] : [cap, a, b]));
        }
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute(
        "flowPosition",
        new Float32BufferAttribute(flowPositions, 1),
    );
    geometry.setAttribute(
        "flowTangent",
        new Float32BufferAttribute(tangents, 3),
    );
    geometry.setAttribute(
        "flowBitangent",
        new Float32BufferAttribute(bitangents, 3),
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
}
