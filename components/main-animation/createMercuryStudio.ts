import {
    BackSide,
    BufferAttribute,
    Color,
    DoubleSide,
    Mesh,
    MeshBasicMaterial,
    PlaneGeometry,
    SphereGeometry,
    Vector3,
} from "three";
import colorPalette from "../../pages/index/colorPalette";

/** A panel of the capture environment and where it sits relative to the shot. */
export type MercuryStudioPanel = {
    mesh: StudioMesh;
    offset: Vector3;
};

type StudioMesh = Mesh<SphereGeometry | PlaneGeometry, MeshBasicMaterial>;

/**
 * The reflection environment the blocks are captured against. It is a designed
 * studio rather than a mirror of the scene: the capture camera sees only these
 * panels plus the background colour, and they follow the pointer so the key
 * light always sits in the blocks' mirror corridor.
 *
 * A gradient studio: an inverted sphere painted dark at the floor and soft at
 * the ceiling, with one oversized key panel in front of it that fades from a
 * bright core to the dome's own level at its edges. Both halves are
 * vertex-coloured, so every direction the shards can mirror has its own value
 * and the metal has a full tonal range to read.
 *
 * The gradient is the whole point. A uniform panel is a binary: a face either
 * mirrors the panel and clips to white, or misses it and hits the black dome,
 * which is what made the field read as flat two-tone tiles. With a continuous
 * environment, the bevel's curved normals sweep it, the facet jitter has
 * something to sample, and each face carries a shade of its own. The key is also
 * pushed off the front faces' mirror corridor (local azimuth 0, the
 * axis-aligned +z normal) so those faces land on its shoulder rather than its
 * flat core.
 */
export default function createMercuryStudio(): MercuryStudioPanel[] {
    const domeColor = new Color(colorPalette.mercuryEnvironment);
    // Keep the authored brightness gradient while inheriting the palette's hue.
    domeColor.multiplyScalar(
        1 / Math.max(domeColor.r, domeColor.g, domeColor.b),
    );
    const keyColor = new Color(colorPalette.mercuryLightKey);
    const dome = new Mesh(
        new SphereGeometry(30, 32, 16),
        new MeshBasicMaterial({
            toneMapped: false,
            side: BackSide,
            vertexColors: true,
        }),
    );
    paint(dome, (point) => {
        const height = point.y / 60 + 0.5;
        const value = 0.015 + 0.3 * height * height;
        return [domeColor.r * value, domeColor.g * value, domeColor.b * value];
    });
    dome.layers.set(1);

    const key = new Mesh(
        new PlaneGeometry(14, 18, 14, 18),
        new MeshBasicMaterial({
            toneMapped: false,
            side: DoubleSide,
            vertexColors: true,
        }),
    );
    paint(key, (point) => {
        const across = Math.abs(point.x) / 7;
        const up = Math.abs(point.y) / 9;
        const edge = Math.min(1, Math.hypot(across, up));
        const core = 1 - edge * edge * (3 - 2 * edge);
        const value = 0.06 + 1.1 * core;
        return [keyColor.r * value, keyColor.g * value, keyColor.b * value];
    });
    key.layers.set(1);

    // A zero offset puts a mesh at the capture point itself, which the frame
    // loop reads as "nothing to aim at".
    return [
        { mesh: dome, offset: new Vector3() },
        { mesh: key, offset: new Vector3(-2.6, 2.2, 11.8) },
    ];
}

/**
 * Vertex-colour a panel, one rgb triple per vertex.
 */
function paint(
    mesh: StudioMesh,
    color: (position: Vector3) => [number, number, number],
) {
    const positions = mesh.geometry.getAttribute("position");
    const colors = new Float32Array(positions.count * 3);
    const point = new Vector3();
    for (let index = 0; index < positions.count; index++) {
        point.fromBufferAttribute(positions, index);
        colors.set(color(point), index * 3);
    }
    mesh.geometry.setAttribute("color", new BufferAttribute(colors, 3));
}

export function disposeMercuryStudio(panels: MercuryStudioPanel[]) {
    for (const { mesh } of panels) {
        mesh.geometry.dispose();
        mesh.material.dispose();
    }
}
