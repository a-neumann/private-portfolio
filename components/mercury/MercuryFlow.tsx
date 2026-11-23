import { useFrame, useThree } from "@react-three/fiber";
import {
    useCallback,
    useDeferredValue,
    useEffect,
    useMemo,
    useRef,
} from "react";
import {
    DoubleSide,
    Group,
    Plane,
    Raycaster,
    Vector2,
    Vector3,
    Vector4,
} from "three";
import createMercuryGeometry from "./createMercuryGeometry";
import createMercuryVolume, {
    POINTER_SWEEP_TOP_U,
    sectionSettingsKey,
    type MercurySectionSettings,
} from "./createMercuryVolume";
import MercuryBlocks from "./MercuryBlocks";
import {
    mercuryFadeShader,
    mercurySurfaceClipShader,
    mercurySurfaceFragmentShader,
    mercurySurfaceNormalShader,
    mercurySurfacePositionShader,
    mercurySurfaceVertexShader,
} from "./mercuryShaders";

// How far from the centreline a touch has to land to count as touching the
// ribbon. The spawn focus uses the volume's looser default; a grab affordance
// that lights up in empty air beside the ribbon would be a lie, and a grab that
// never fires where the metal clearly is would be worse.
const TOUCH_REACH = 1.8;
// How far the surface can be held out from where it was grabbed. Beyond this
// the cursor simply slides and the ribbon stops following.
const PULL_REACH = 2.6;
// The same spring, tuned twice: stiff and critically damped while the surface
// is in hand so it tracks the cursor, slack and underdamped once released so
// it overshoots and settles instead of sliding home like a magnet. Damping is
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

export default function MercuryFlow({
    sections,
    blockDensity = 0.2,
    blockLife = 2,
    flowSpeed = 1,
    waveAmp = 1,
    pullWobble = 0.65,
    pullRadius = 2.2,
    pullStretch = 0.8,
    pointerResetSpeed = 1,
    blockBevel = 0.25,
    twist = 0,
    resolution = 1,
    wireframe = false,
}: {
    sections: MercurySectionSettings;
    blockDensity?: number;
    blockLife?: number;
    flowSpeed?: number;
    waveAmp?: number;
    // Touch response: how long the ribbon rings after being let go, how wide a
    // region of it a grab owns, and how far that region trails the cursor.
    pullWobble?: number;
    pullRadius?: number;
    pullStretch?: number;
    pointerResetSpeed?: number;
    blockBevel?: number;
    twist?: number;
    resolution?: number;
    wireframe?: boolean;
}) {
    const volume = useMemo(() => createMercuryVolume(), []);
    // The section controls arrive inside the shared settings object, whose
    // identity changes whenever any unrelated control moves. The rebuild keys
    // on their signature instead, and reads the values from the ref.
    const sectionsRef = useRef(sections);
    sectionsRef.current = sections;
    const sectionsKey = sectionSettingsKey(sections);
    // Rebuilding the mesh is the expensive part of a slider drag, so React
    // defers these values and keeps the controls responsive meanwhile.
    const deferredTwist = useDeferredValue(twist);
    const deferredResolution = useDeferredValue(resolution);
    const deferredSectionsKey = useDeferredValue(sectionsKey);
    const geometry = useMemo(() => {
        volume.params.twist = deferredTwist;
        volume.setSections(sectionsRef.current);
        return createMercuryGeometry(volume, deferredResolution);
    }, [volume, deferredTwist, deferredResolution, deferredSectionsKey]);
    // Compiled materials retain these uniform objects. Refs preserve their
    // identity across Fast Refresh and prop changes, unlike memoized values.
    const time = useRef({ value: 0 }).current;
    // The block lifecycle runs on real seconds, independent of flowSpeed.
    const blockTime = useRef({ value: 0 }).current;
    const density = useRef({ value: blockDensity }).current;
    const blockLifeUniform = useRef({ value: blockLife }).current;
    const wave = useRef({ value: waveAmp }).current;
    // The pointer is the single spawn control for the block field and the
    // holes it carves in the ribbon, so both materials share one uniform.
    // It starts at the top of the idle sweep, where the focus begins its cycle.
    const pointer = useMemo(
        () => ({
            value: volume.sampleCenter(POINTER_SWEEP_TOP_U, new Vector3()),
        }),
        [volume],
    );
    const reducedMotion = useRef(false);
    const { viewport, gl, camera } = useThree();
    const portrait = viewport.width < viewport.height * 0.8;
    const scale = portrait
        ? Math.min(viewport.width / 12, viewport.height / 18)
        : Math.min(viewport.width / 18, viewport.height / 12.4);

    // Touching the ribbon. The cursor is cast onto the plane the flow rests in
    // — a better grab target than the mesh itself, which the shader displaces
    // and the CPU raycast cannot see. Over the ribbon that raises a swell under
    // the pointer; pressing there captures the point as a grab anchor, moving
    // drags the surface toward the cursor, and releasing lets a spring carry it
    // home. The pull is deliberately confined to the plane: dragging toward the
    // camera would separate the grab point from the cursor and feel broken.
    const group = useRef<Group>(null);
    const raycaster = useMemo(() => new Raycaster(), []);
    const touchPlane = useMemo(() => new Plane(new Vector3(0, 0, 1), 0), []);
    // Screen position of the cursor in client pixels, and the scratch vector
    // the raycaster wants them in. Kept apart on purpose: resolving clobbers
    // the second, and the frame loop has to keep reading the first.
    const pointerClient = useRef({ x: 0, y: 0 }).current;
    const pointerNdc = useRef(new Vector2()).current;
    const touchHit = useRef(new Vector3()).current;
    const grab = useRef({ value: new Vector3() }).current;
    const pull = useRef({ value: new Vector3() }).current;
    const touch = useRef({ value: new Vector4() }).current;
    const pullRadiusUniform = useRef({ value: pullRadius }).current;
    const pullStretchUniform = useRef({ value: pullStretch }).current;
    const dragging = useRef(false);
    const pullTarget = useRef(new Vector3()).current;
    const pullForce = useRef(new Vector3()).current;
    const pullVelocity = useRef(new Vector3()).current;
    const pointerSeen = useRef(false);
    const cursor = useRef("");

    // Resolve a client position to the flow's plane in volume space.
    const resolvePointer = useCallback(
        (x: number, y: number) => {
            const rect = gl.domElement.getBoundingClientRect();
            pointerNdc.set(
                ((x - rect.left) / rect.width) * 2 - 1,
                -((y - rect.top) / rect.height) * 2 + 1,
            );
            raycaster.setFromCamera(pointerNdc, camera);
            if (!raycaster.ray.intersectPlane(touchPlane, touchHit))
                return false;
            group.current?.worldToLocal(touchHit);
            return true;
        },
        [gl, camera, raycaster, touchPlane, touchHit],
    );

    useEffect(() => {
        const canvas = gl.domElement;
        const onPointerMove = (event: PointerEvent) => {
            pointerClient.x = event.clientX;
            pointerClient.y = event.clientY;
            pointerSeen.current = true;
        };
        const onPointerDown = (event: PointerEvent) => {
            if (event.button !== 0) return;
            pointerClient.x = event.clientX;
            pointerClient.y = event.clientY;
            pointerSeen.current = true;
            if (!resolvePointer(event.clientX, event.clientY)) return;
            if (!volume.onFlow(touchHit, TOUCH_REACH)) return;
            grab.value.copy(touchHit);
            pullVelocity.set(0, 0, 0);
            dragging.current = true;
        };
        const release = () => {
            dragging.current = false;
        };
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
        return () => {
            canvas.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointerup", release);
            window.removeEventListener("pointercancel", release);
        };
    }, [gl, volume, resolvePointer]);

    useEffect(() => {
        const preference = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        const update = () => {
            reducedMotion.current = preference.matches;
        };
        update();
        preference.addEventListener("change", update);
        return () => preference.removeEventListener("change", update);
    }, []);

    useEffect(() => () => geometry.dispose(), [geometry]);

    useFrame((_, delta) => {
        density.value = blockDensity;
        blockLifeUniform.value = blockLife;
        wave.value = waveAmp;
        pullRadiusUniform.value = pullRadius;
        pullStretchUniform.value = pullStretch;
        // Account for normal slow frames; only limit long suspension jumps.
        if (!reducedMotion.current) {
            const frame = Math.min(delta, 0.25);
            time.value += frame * flowSpeed;
            blockTime.value += frame;
        }
        // Touch response, which runs under reduced motion too: unlike the
        // ribbon's own drift it only ever moves because the user moved.
        const step = Math.min(delta, 1 / 30);
        const overFlow =
            pointerSeen.current &&
            resolvePointer(pointerClient.x, pointerClient.y) &&
            volume.onFlow(touchHit, TOUCH_REACH);
        if (dragging.current) {
            pullTarget.copy(touchHit).sub(grab.value);
            pullTarget.z = 0;
            if (pullTarget.length() > PULL_REACH)
                pullTarget.setLength(PULL_REACH);
        } else {
            pullTarget.set(0, 0, 0);
        }
        const stiffness = dragging.current
            ? PULL_STIFFNESS
            : PULL_RETURN_STIFFNESS;
        const returnDamping =
            PULL_RETURN_DAMPING_FIRM -
            pullWobble * (PULL_RETURN_DAMPING_FIRM - PULL_RETURN_DAMPING_LOOSE);
        const damping = dragging.current ? PULL_DAMPING : returnDamping;
        pullForce
            .copy(pullTarget)
            .sub(pull.value)
            .multiplyScalar(stiffness)
            .addScaledVector(pullVelocity, -damping);
        pullVelocity.addScaledVector(pullForce, step);
        pull.value.addScaledVector(pullVelocity, step);
        // The swell answers the cursor anywhere over the ribbon, and stands
        // down while a drag owns the surface.
        const swell = dragging.current || !overFlow ? 0 : 1;
        touch.value.x = touchHit.x;
        touch.value.y = touchHit.y;
        touch.value.w += (swell - touch.value.w) * Math.min(1, delta * 8);
        const wanted = dragging.current ? "grabbing" : overFlow ? "grab" : "";
        if (wanted !== cursor.current) {
            cursor.current = wanted;
            gl.domElement.style.cursor = wanted;
        }
    });

    return (
        <group
            ref={group}
            scale={scale}
            rotation={[0.1, -0.16, portrait ? 0.55 : 0]}
        >
            <mesh geometry={geometry} frustumCulled={false} receiveShadow>
                <meshStandardMaterial
                    color="#fff9ed"
                    metalness={1}
                    roughness={0.095}
                    envMapIntensity={1.7}
                    side={DoubleSide}
                    wireframe={wireframe}
                    onBeforeCompile={(shader) => {
                        shader.uniforms.uTime = time;
                        shader.uniforms.uBlockTime = blockTime;
                        shader.uniforms.uBlocks = density;
                        shader.uniforms.uWave = wave;
                        shader.uniforms.uBlockLife = blockLifeUniform;
                        shader.uniforms.uPointer = pointer;
                        shader.uniforms.uGrab = grab;
                        shader.uniforms.uPull = pull;
                        shader.uniforms.uTouch = touch;
                        shader.uniforms.uPullRadius = pullRadiusUniform;
                        shader.uniforms.uPullStretch = pullStretchUniform;
                        shader.vertexShader =
                            mercurySurfaceVertexShader + shader.vertexShader;
                        shader.vertexShader = shader.vertexShader
                            .replace(
                                "#include <beginnormal_vertex>",
                                mercurySurfaceNormalShader,
                            )
                            .replace(
                                "#include <begin_vertex>",
                                mercurySurfacePositionShader,
                            );
                        shader.fragmentShader =
                            mercurySurfaceFragmentShader +
                            shader.fragmentShader;
                        shader.fragmentShader = shader.fragmentShader
                            .replace(
                                "#include <clipping_planes_fragment>",
                                "#include <clipping_planes_fragment>\n" +
                                    mercurySurfaceClipShader,
                            )
                            .replace(
                                "#include <dithering_fragment>",
                                mercuryFadeShader,
                            );
                    }}
                    customProgramCacheKey={() => "mercury-surface-v10"}
                />
            </mesh>
            {blockDensity > 0 && (
                <MercuryBlocks
                    volume={volume}
                    sectionsKey={deferredSectionsKey}
                    time={time}
                    blockTime={blockTime}
                    density={density}
                    wave={wave}
                    blockLife={blockLifeUniform}
                    pointer={pointer}
                    grab={grab}
                    pull={pull}
                    touch={touch}
                    pullRadius={pullRadiusUniform}
                    pullStretch={pullStretchUniform}
                    pointerResetSpeed={pointerResetSpeed}
                    reducedMotion={reducedMotion}
                    blockBevel={blockBevel}
                    twist={deferredTwist}
                    wireframe={wireframe}
                />
            )}
        </group>
    );
}
