import { useThree } from "@react-three/fiber";
import { useCallback, useMemo, type RefObject } from "react";
import { Object3D, Plane, Raycaster, Vector2, Vector3 } from "three";

/**
 * Cast a pointer position onto the plane the flow rests in, in volume space.
 *
 * The mesh itself is displaced on the GPU, so a CPU raycast against it would
 * disagree with what is on screen; the resting plane is the honest grab target,
 * and both the touch response and the spawn focus want the same answer.
 *
 * The two entry points are deliberately not interchangeable. `atClient` takes
 * client pixels and converts them, `atNdc` takes coordinates already in normalized
 * device space. Converting in place is what used to make every frame after the
 * first resolve the cursor to the top-left corner, so the scratch vector is
 * owned here and never handed out.
 */
export default function useFlowPlaneProbe(
    reference: RefObject<Object3D | null>,
) {
    const { gl, camera } = useThree();
    const scratch = useMemo(
        () => ({
            ndc: new Vector2(),
            plane: new Plane(new Vector3(0, 0, 1), 0),
            raycaster: new Raycaster(),
        }),
        [],
    );

    const atNdc = useCallback(
        (ndc: Vector2, target: Vector3) => {
            scratch.raycaster.setFromCamera(ndc, camera);
            if (!scratch.raycaster.ray.intersectPlane(scratch.plane, target))
                return false;
            reference.current?.worldToLocal(target);
            return true;
        },
        [camera, reference, scratch],
    );

    const atClient = useCallback(
        (clientX: number, clientY: number, target: Vector3) => {
            const rect = gl.domElement.getBoundingClientRect();
            scratch.ndc.set(
                ((clientX - rect.left) / rect.width) * 2 - 1,
                -((clientY - rect.top) / rect.height) * 2 + 1,
            );
            return atNdc(scratch.ndc, target);
        },
        [atNdc, gl],
    );

    return useMemo(() => ({ atClient, atNdc }), [atClient, atNdc]);
}
