/// <reference types="bun" />
import assert from "node:assert/strict";
import { test } from "bun:test";
import { Vector3 } from "three";
import createMercuryBlocks from "./createMercuryBlocks";
import createMercuryGeometry from "./createMercuryGeometry";
import createMercuryVolume, {
    defaultSectionSettings,
} from "./createMercuryVolume";

const volume = createMercuryVolume();

test("the liquid is a closed, outward-wound solid with finite attributes", () => {
    const geometry = createMercuryGeometry(volume, 1);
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

test("blocks fill the whole flow so the pointer can summon them anywhere", () => {
    const blocks = createMercuryBlocks(volume);
    assert(blocks.length > 0);
    assert(blocks.length < 6000, "Keep the instance count bounded");
    const cells = new Set(
        blocks.map((block) => block.position.toArray().join(",")),
    );
    assert.equal(cells.size, blocks.length);
    for (const block of blocks) {
        assert(block.position.toArray().every(Number.isFinite));
        assert(block.flowPosition >= 0 && block.flowPosition <= 1);
        assert(block.drift.length() > 0.99 && block.drift.length() < 1.01);
    }
    // Cells exist near both the tail and the head of the ribbon, so the
    // pointer gate is the only thing deciding where the cluster lives.
    assert(blocks.some((block) => block.flowPosition < 0.2));
    assert(blocks.some((block) => block.flowPosition > 0.8));
});

test("the default section settings reproduce the authored volume", () => {
    const authored = createMercuryVolume();
    const restored = createMercuryVolume();
    restored.setSections(defaultSectionSettings());
    for (const u of [0, 0.26, 0.5, 0.73, 1]) {
        for (const angle of [0, Math.PI / 2, Math.PI]) {
            const before = authored.sampleSurface(u, angle, new Vector3());
            const after = restored.sampleSurface(u, angle, new Vector3());
            assert(before.distanceTo(after) < 1e-6);
        }
    }
});

test("section settings reshape the thickness and bowl of the volume", () => {
    const volume = createMercuryVolume();
    const rest = volume.sampleSurface(0.73, Math.PI / 2, new Vector3()).clone();
    const settings = defaultSectionSettings();
    settings.section8Thickness = 1;
    settings.section8Bowl = 0;
    volume.setSections(settings);
    const reshaped = volume.sampleSurface(0.73, Math.PI / 2, new Vector3());
    assert(rest.distanceTo(reshaped) > 0.1);
});
