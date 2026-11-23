import { Environment, Lightformer } from "@react-three/drei";
import { BackSide } from "three";
import { MERCURY_BACKGROUND } from "./mercuryShaders";

export default function MercuryEnvironment() {
    return (
        <Environment
            files="/environments/studio_small_03_2k.hdr"
            environmentRotation={[0, 0.8, 0]}
            resolution={512}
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
                color="#fff8ed"
                intensity={3.5}
            />
            <Lightformer
                position={[1, 1, 7]}
                target={[0, 0, 0]}
                scale={[5, 7]}
                color="#fffdf8"
                intensity={2.5}
            />
            <Lightformer
                position={[5, -3, 2]}
                target={[0, 0, 0]}
                scale={[5, 7]}
                color="#e8d5b8"
                intensity={1.8}
            />
            <Lightformer
                position={[-5, -1, -4]}
                target={[0, 0, 0]}
                scale={[1, 9]}
                color="#fffaf0"
                intensity={4}
            />
            <Lightformer
                position={[-1, 1, 5]}
                target={[0, 0, 0]}
                scale={[1.3, 5]}
                color="#14120f"
                intensity={1}
            />
        </Environment>
    );
}
