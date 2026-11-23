import { Vector3 } from "three";
import type { MercuryVolume } from "./createMercuryVolume";
import mercuryTransition, {
    MERCURY_TRANSITION_BOUNDS,
} from "./mercuryTransition";
import { MERCURY_BLOCK_SIZE } from "./mercuryShaders";

export type MercuryBlock = {
    position: Vector3;
    flowPosition: number;
};

export default function createMercuryBlocks(
    volume: MercuryVolume,
): MercuryBlock[] {
    const cells = new Map<
        string,
        { position: Vector3; flowPosition: number; samples: number }
    >();
    const position = new Vector3();
    // Sample the interior, not just its skin, so the exposed cluster remains solid.
    for (let ring = 110; ring <= 192; ring++) {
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
    return Array.from(cells.values(), (cell) => ({
        position: cell.position,
        flowPosition: cell.flowPosition / cell.samples,
    })).filter(
        (block) => mercuryTransition(block.position, block.flowPosition) > 0.02,
    );
}
