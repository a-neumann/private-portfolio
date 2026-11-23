import { Vector3 } from "three";
import type { MercuryVolume } from "./createMercuryVolume";
import mercuryTransition, {
    MERCURY_TRANSITION_BOUNDS,
} from "./mercuryTransition";
import { MERCURY_BLOCK_SIZE } from "./mercuryShaders";

export type MercuryBlock = {
    position: Vector3;
    flowPosition: number;
    drift: Vector3;
};

// Deterministic per-cell hash in [0, 1).
function hashCell(x: number, y: number, z: number, salt: number) {
    const noise =
        Math.sin((x + 1) * 127.1 * salt + (y + 1) * 311.7 + (z + 1) * 74.7) *
        43758.5453;
    return noise - Math.floor(noise);
}

export default function createMercuryBlocks(
    volume: MercuryVolume,
): MercuryBlock[] {
    const cells = new Map<
        string,
        { position: Vector3; flowPosition: number; samples: number }
    >();
    const position = new Vector3();
    // Sample the interior, not just its skin, so the exposed cluster remains solid.
    for (let ring = 110; ring <= 198; ring++) {
        const u = ring / 200;
        for (let column = 0; column <= 64; column++) {
            const across = column / 32 - 1;
            for (let layer = 0; layer <= 4; layer++) {
                volume.sampleInterior(u, across, layer / 2 - 1, position);
                if (
                    position.x < MERCURY_TRANSITION_BOUNDS.side[0] ||
                    position.y > MERCURY_TRANSITION_BOUNDS.height[1]
                )
                    continue;
                const x = Math.floor(position.x / MERCURY_BLOCK_SIZE);
                const y = Math.floor(position.y / MERCURY_BLOCK_SIZE);
                const z = Math.floor(position.z / MERCURY_BLOCK_SIZE);
                const key = `${x},${y},${z}`;
                const cell = cells.get(key);
                if (cell) {
                    cell.flowPosition += u;
                    cell.samples++;
                } else {
                    cells.set(key, {
                        position: new Vector3(
                            x + 0.5,
                            y + 0.5,
                            z + 0.5,
                        ).multiplyScalar(MERCURY_BLOCK_SIZE),
                        flowPosition: u,
                        samples: 1,
                    });
                }
            }
        }
    }
    const center = new Vector3();
    const blocks = Array.from(cells.entries(), ([key, cell]) => {
        const [x, y, z] = key.split(",").map(Number);
        const flowPosition = cell.flowPosition / cell.samples;
        // Outward from the centerline at the block's flow position, with a
        // seeded perturbation so departing shards fan out instead of moving
        // in one rigid formation.
        volume.sampleCenter(flowPosition, center);
        const drift = cell.position.clone().sub(center);
        if (drift.lengthSq() < 1e-4) drift.set(0, 1, 0);
        drift.normalize();
        drift.x += (hashCell(x, y, z, 1.7) - 0.5) * 0.6;
        drift.y += (hashCell(x, y, z, 2.3) - 0.5) * 0.6;
        drift.z += (hashCell(x, y, z, 3.1) - 0.5) * 0.6;
        drift.normalize();
        return { position: cell.position, flowPosition, drift };
    }).filter(
        (block) => mercuryTransition(block.position, block.flowPosition) > 0.02,
    );
    return blocks;
}
