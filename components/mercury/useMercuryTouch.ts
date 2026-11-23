import { useFrame, useThree } from "@react-three/fiber";
import { damp } from "maath/easing";
import { useEffect, useRef, type RefObject } from "react";
import { Group, Vector3 } from "three";
import type { MercuryUniforms } from "./createMercuryUniforms";
import type { MercuryVolume } from "./createMercuryVolume";
import useFlowPlaneProbe from "./useFlowPlaneProbe";

// How far from the centreline a touch has to land to count as touching the
// ribbon. The spawn focus uses the volume's looser default; a grab affordance
// that lights up in empty air beside the ribbon would be a lie, and a grab that
// never fires where the metal clearly is would be worse.
const TOUCH_REACH = 1.8;
// How far the surface can be held out from where it was grabbed. Beyond this
// the cursor simply slides and the ribbon stops following.
const PULL_REACH = 2.6;
// The same spring, tuned twice: stiff and heavily damped while the surface is in
// hand so it tracks the cursor, slack and underdamped once released so it
// overshoots and settles instead of sliding home like a magnet. Damping is
// bounded by the frame step (c * dt must stay under 1), hence the low numbers.
const PULL_STIFFNESS = 420;
const PULL_DAMPING = 26;
const PULL_RETURN_STIFFNESS = 130;
// The wobble control's two ends. Wobble is the slider's name for what the
// return damping is not: firm stops the ribbon dead on the way home, loose lets
// it ring for a while. Damping is what the overshoot is actually a function of,
// so the control inverts it.
const PULL_RETURN_DAMPING_FIRM = 24;
const PULL_RETURN_DAMPING_LOOSE = 2;

/**
 * Touching the ribbon. The cursor is cast onto the plane the flow rests in;
 * over the ribbon that raises a swell under the pointer, pressing there
 * captures the point as a grab anchor, moving drags the surface toward the
 * cursor, and releasing lets a spring carry it home. The pull is deliberately
 * confined to the plane: dragging toward the camera would separate the grab
 * point from the cursor and feel broken.
 *
 * Everything it learns is written straight into the shared uniforms, so the
 * ribbon, its analytic normals and the block anchors all deform together — they
 * already read the same deformation hook.
 */
export default function useMercuryTouch({
    volume,
    group,
    uniforms,
    wobble,
}: {
    volume: MercuryVolume;
    group: RefObject<Group | null>;
    uniforms: MercuryUniforms;
    // How long the ribbon rings after being let go: 0 stops it dead, 1 lets it
    // ring for a while.
    wobble: number;
}) {
    const { gl } = useThree();
    const probe = useFlowPlaneProbe(group);
    // Screen position of the cursor in client pixels, kept apart from the
    // probe's own scratch space on purpose: the frame loop has to keep reading
    // it long after the last resolve.
    const pointerClient = useRef({ x: 0, y: 0 }).current;
    const pointerSeen = useRef(false);
    const hit = useRef(new Vector3()).current;
    const dragging = useRef(false);
    const target = useRef(new Vector3()).current;
    const force = useRef(new Vector3()).current;
    const velocity = useRef(new Vector3()).current;
    const cursor = useRef("");

    useEffect(() => {
        const canvas = gl.domElement;
        const track = (event: PointerEvent) => {
            pointerClient.x = event.clientX;
            pointerClient.y = event.clientY;
            pointerSeen.current = true;
        };
        const onPointerDown = (event: PointerEvent) => {
            if (event.button !== 0) return;
            track(event);
            if (!probe.atClient(event.clientX, event.clientY, hit)) return;
            if (!volume.onFlow(hit, TOUCH_REACH)) return;
            uniforms.uGrab.value.copy(hit);
            velocity.set(0, 0, 0);
            dragging.current = true;
        };
        const release = () => {
            dragging.current = false;
        };
        canvas.addEventListener("pointermove", track);
        canvas.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
        return () => {
            canvas.removeEventListener("pointermove", track);
            canvas.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointerup", release);
            window.removeEventListener("pointercancel", release);
        };
    }, [gl, probe, uniforms, volume, pointerClient, hit, velocity]);

    useFrame((_, delta) => {
        // Touch response runs under reduced motion too: unlike the ribbon's own
        // drift it only ever moves because the user moved.
        const step = Math.min(delta, 1 / 30);
        const overFlow =
            pointerSeen.current &&
            probe.atClient(pointerClient.x, pointerClient.y, hit) &&
            volume.onFlow(hit, TOUCH_REACH);
        if (dragging.current) {
            target.copy(hit).sub(uniforms.uGrab.value);
            target.z = 0;
            if (target.length() > PULL_REACH) target.setLength(PULL_REACH);
        } else {
            target.set(0, 0, 0);
        }
        const stiffness = dragging.current
            ? PULL_STIFFNESS
            : PULL_RETURN_STIFFNESS;
        const returnDamping =
            PULL_RETURN_DAMPING_FIRM -
            wobble * (PULL_RETURN_DAMPING_FIRM - PULL_RETURN_DAMPING_LOOSE);
        const damping = dragging.current ? PULL_DAMPING : returnDamping;
        force
            .copy(target)
            .sub(uniforms.uPull.value)
            .multiplyScalar(stiffness)
            .addScaledVector(velocity, -damping);
        velocity.addScaledVector(force, step);
        uniforms.uPull.value.addScaledVector(velocity, step);
        // The swell answers the cursor anywhere over the ribbon, and stands
        // down while a drag owns the surface.
        const swell = dragging.current || !overFlow ? 0 : 1;
        uniforms.uTouch.value.x = hit.x;
        uniforms.uTouch.value.y = hit.y;
        // SmoothDamp at omega 8; its omega is 2 / smoothTime.
        damp(uniforms.uTouch.value, "w", swell, 0.25, delta);
        const wanted = dragging.current ? "grabbing" : overFlow ? "grab" : "";
        if (wanted !== cursor.current) {
            cursor.current = wanted;
            gl.domElement.style.cursor = wanted;
        }
    });
}
