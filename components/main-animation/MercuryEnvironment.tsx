import { Environment, Lightformer } from "@react-three/drei";
import { BackSide } from "three";
import { MERCURY_BACKGROUND } from "./mercuryShaders";
import colorPalette from "../../pages/index/colorPalette";

export default function MercuryEnvironment({
    reducedDetail,
}: {
    reducedDetail: boolean;
}) {
    return (
        <Environment
            files={
                reducedDetail
                    ? "/environments/studio_small_03_1k.hdr"
                    : "/environments/studio_small_03_2k.hdr"
            }
            environmentRotation={[0, 0.8, 0]}
            resolution={reducedDetail ? 512 : 1024}
            frames={1}
        >
            {/* CC0 studio by Greg Zaal: https://polyhaven.com/a/studio_small_03 */}
            <mesh scale={50}>
                <sphereGeometry args={[1, 32, 16]} />
                <meshBasicMaterial
                    color={MERCURY_BACKGROUND}
                    side={BackSide}
                    transparent
                    opacity={0.045}
                    depthWrite={false}
                />
            </mesh>
            <Lightformer
                position={[-4, 5, 4]}
                target={[0, 0, 0]}
                scale={[8, 5]}
                color={colorPalette.mercuryLightKey}
                intensity={3.5}
            />
            <Lightformer
                position={[1, 1, 7]}
                target={[0, 0, 0]}
                scale={[5, 7]}
                color={colorPalette.mercuryLightFill}
                intensity={2.5}
            />
            <Lightformer
                position={[5, -3, 2]}
                target={[0, 0, 0]}
                scale={[5, 7]}
                color={colorPalette.mercuryLightBounce}
                intensity={1.8}
            />
            <Lightformer
                position={[-5, -1, -4]}
                target={[0, 0, 0]}
                scale={[1, 9]}
                color={colorPalette.mercuryLightRim}
                intensity={4}
            />
            {/* The blocks' front faces mirror toward world azimuth -19 deg,
                elevation -10 deg (otherwise the dark studio floor), and the
                env map is spun by environmentRotation's +0.8 rad, so that
                corridor sits at azimuth -65 deg in lightformer space. One
                wide panel there saturates every face to flat white; two
                narrow bands with a dark gap straddling the corridor make
                each face reflect bright-dark-bright stripes, which is what
                sells the mirror read on axis-aligned cubes. */}
            <Lightformer
                position={[-7.0, -1.4, 2.3]}
                target={[0, 0, 0]}
                scale={[1.2, 2.5]}
                color={colorPalette.mercuryLightRim}
                intensity={3.5}
            />
            <Lightformer
                position={[-6.3, -1.4, 3.9]}
                target={[0, 0, 0]}
                scale={[1.2, 2.5]}
                color={colorPalette.mercuryLightRim}
                intensity={3.5}
            />
            <Lightformer
                position={[-1, 1, 5]}
                target={[0, 0, 0]}
                scale={[1.3, 5]}
                color={colorPalette.mercuryLightFlag}
                intensity={1}
            />
        </Environment>
    );
}
