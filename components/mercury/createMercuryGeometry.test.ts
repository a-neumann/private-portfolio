/// <reference types="bun" />
import assert from "node:assert/strict";
import { test } from "bun:test";
import { Vector3 } from "three";
import createMercuryBlocks from "./createMercuryBlocks";
import createMercuryGeometry from "./createMercuryGeometry";
import createMercuryVolume from "./createMercuryVolume";
import mercuryTransition from "./mercuryTransition";

const volume = createMercuryVolume();

test("the liquid is a closed, outward-wound solid with finite attributes", () => {
    const geometry = createMercuryGeometry(volume);
    try {
        const index = geometry.getIndex();
        assert(index);
        const edges = new Map<string, { count: number; direction: number }>();
        const positions = geometry.getAttribute("position");
        const a = new Vector3();
        const b = new Vector3();
        const c = new Vector3();
        let signedVolume = 0;
        for (let i = 0; i < index.count; i += 3) {
            const triangle = [
                index.getX(i),
                index.getX(i + 1),
                index.getX(i + 2),
            ];
            a.fromBufferAttribute(positions, triangle[0]);
            b.fromBufferAttribute(positions, triangle[1]);
            c.fromBufferAttribute(positions, triangle[2]);
            signedVolume += a.dot(b.cross(c)) / 6;
            for (let edgeIndex = 0; edgeIndex < 3; edgeIndex++) {
                const start = triangle[edgeIndex];
                const end = triangle[(edgeIndex + 1) % 3];
                const key = `${Math.min(start, end)},${Math.max(start, end)}`;
                const edge = edges.get(key) ?? { count: 0, direction: 0 };
                edge.count++;
                edge.direction += start < end ? 1 : -1;
                edges.set(key, edge);
            }
        }
        assert(signedVolume > 0, "The surface must face outward");
        assert(
            [...edges.values()].every(
                (edge) => edge.count === 2 && edge.direction === 0,
            ),
        );
        for (const attribute of Object.values(geometry.attributes)) {
            assert(Array.from(attribute.array).every(Number.isFinite));
        }
    } finally {
        geometry.dispose();
    }
});

test("interior samples stay between the two sides of each section", () => {
    for (const u of [0, 0.26, 0.5, 0.73, 1]) {
        for (const across of [-1, -0.5, 0, 0.5, 1]) {
            const lower = volume.sampleInterior(u, across, -1, new Vector3());
            const upper = volume.sampleInterior(u, across, 1, new Vector3());
            const middle = volume.sampleInterior(u, across, 0, new Vector3());
            assert(middle.distanceTo(lower.lerp(upper, 0.5)) < 1e-6);
        }
    }
});

test("blocks occupy unique cells within the shared transition region", () => {
    const blocks = createMercuryBlocks(volume);
    assert(blocks.length > 0);
    assert(blocks.length < 2000, "Keep the initial cluster bounded");
    const cells = new Set(
        blocks.map((block) => block.position.toArray().join(",")),
    );
    assert.equal(cells.size, blocks.length);
    for (const block of blocks) {
        assert(block.position.toArray().every(Number.isFinite));
        assert(block.flowPosition >= 0 && block.flowPosition <= 1);
        assert(mercuryTransition(block.position, block.flowPosition) > 0.02);
    }
    assert.equal(mercuryTransition(new Vector3(-5, -3, 0), 0.3), 0);
    assert.equal(mercuryTransition(new Vector3(7.8, 5.85, 0), 1), 0);
    // The upper curl near the far top-right tip participates, so blocks
    // run all the way to the head of the flow.
    assert(mercuryTransition(new Vector3(6.4, 4.8, 0), 0.94) > 0.02);
});
