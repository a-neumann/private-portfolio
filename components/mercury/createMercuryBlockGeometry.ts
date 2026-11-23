import {
    BoxGeometry,
    BufferGeometry,
    InstancedBufferAttribute,
    Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { MercuryBlock } from "./createMercuryBlocks";
import { MERCURY_BLOCK_SIZE } from "./mercuryShaders";

const UP = new Vector3(0, 1, 0);
const X_AXIS = new Vector3(1, 0, 0);
// A normal this axis-aligned sits on a flat face.
const FLAT_FACE = 0.999;
// Radians of facet tilt a flat face is allowed to lean by.
const FACET_JITTER = 0.12;

// Deterministic per-index hash in [0, 1), matching the per-cell hash the block
// field's drift is seeded from.
function hashIndex(index: number, salt: number) {
    const noise = Math.sin((index + 1) * salt) * 43758.5453;
    return noise - Math.floor(noise);
}

/**
 * One shard geometry for the whole field: a beveled box whose triangles carry
 * the normals that make it read as polished metal at block scale.
 *
 * The edges are beveled for real — one segment of chamfer around every edge and
 * corner, whose vertices carry the rounding's own normals. That single grade of
 * triangles is what makes both the silhouette and the shading read as rounded; a
 * purely normal-based fake never reaches the outline, so at block scale it
 * disappears. `bevel` is the edge thickness as a fraction of the block size, 0
 * being the hard box.
 *
 * The flat face interiors keep the old trick: a flat face mirrors exactly one
 * environment direction, which renders as one uniform color per face — a
 * sticker, not a mirror. Tilting those normals a few degrees makes every face
 * sweep a gradient of the environment across itself (Gouraud-interpolated
 * normals), so the shards read as polished metal. The bevel is deliberately left
 * out of that jitter so its fillet stays one continuous round.
 */
export default function createMercuryBlockGeometry(
    blocks: MercuryBlock[],
    bevel: number,
) {
    const radius = bevel * MERCURY_BLOCK_SIZE;
    const geometry = radius
        ? new RoundedBoxGeometry(
              MERCURY_BLOCK_SIZE,
              MERCURY_BLOCK_SIZE,
              MERCURY_BLOCK_SIZE,
              1,
              radius,
          )
        : new BoxGeometry(
              MERCURY_BLOCK_SIZE,
              MERCURY_BLOCK_SIZE,
              MERCURY_BLOCK_SIZE,
          );
    tiltFlatFaces(geometry);
    return addBlockAttributes(geometry, blocks);
}

/**
 * Lean every fully flat triangle a few degrees off its analytic normal, leaving
 * the bevel alone.
 */
function tiltFlatFaces(geometry: BufferGeometry) {
    const normals = geometry.getAttribute("normal");
    const normal = new Vector3();
    const tangent = new Vector3();
    const bitangent = new Vector3();
    // Whole triangles rather than single vertices: only the fully flat ones take
    // the facet tilt, so every bevel triangle keeps its analytic normal and the
    // fillet shades as one continuous round.
    for (let corner = 0; corner < normals.count; corner += 3) {
        let flat = true;
        for (let offset = 0; offset < 3; offset++) {
            normal.fromBufferAttribute(normals, corner + offset);
            flat &&=
                Math.max(
                    Math.abs(normal.x),
                    Math.abs(normal.y),
                    Math.abs(normal.z),
                ) > FLAT_FACE;
        }
        if (!flat) continue;
        for (let offset = 0; offset < 3; offset++) {
            const index = corner + offset;
            normal.fromBufferAttribute(normals, index);
            tangent
                .crossVectors(normal, Math.abs(normal.y) > 0.9 ? X_AXIS : UP)
                .normalize();
            bitangent.crossVectors(normal, tangent);
            tangent.multiplyScalar(
                (hashIndex(index, 12.9898) - 0.5) * 2 * FACET_JITTER,
            );
            bitangent.multiplyScalar(
                (hashIndex(index, 78.233) - 0.5) * 2 * FACET_JITTER,
            );
            normal.add(tangent).add(bitangent).normalize();
            normals.setXYZ(index, normal.x, normal.y, normal.z);
        }
    }
    normals.needsUpdate = true;
}

/**
 * Attach the per-instance attributes the block shader reads.
 */
function addBlockAttributes(geometry: BufferGeometry, blocks: MercuryBlock[]) {
    // They are built for this geometry instead of being shared into it: a bevel
    // change builds a new geometry and disposes the old one, and a dispose frees
    // the buffers of every attribute it knows about, so shared ones would go with
    // it and leave the new geometry drawing with unbound attributes.
    geometry.setAttribute(
        "flowPosition",
        new InstancedBufferAttribute(
            new Float32Array(blocks.map((block) => block.flowPosition)),
            1,
        ),
    );
    geometry.setAttribute(
        "blockDrift",
        new InstancedBufferAttribute(
            new Float32Array(
                blocks.flatMap((block) => [
                    block.drift.x,
                    block.drift.y,
                    block.drift.z,
                ]),
            ),
            3,
        ),
    );
    return geometry;
}
