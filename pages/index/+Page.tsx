import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import { css } from "../../styled-system/css";

function RotatingBox() {
    const mesh = useRef<Mesh>(null);

    useFrame((_, delta) => {
        if (mesh.current) {
            mesh.current.rotation.x += delta * 0.3;
            mesh.current.rotation.y += delta * 0.5;
        }
    });

    return (
        <mesh ref={mesh} rotation={[0.4, 0.6, 0]}>
            <boxGeometry args={[2, 2, 2]} />
            <meshStandardMaterial color="#8b5cf6" roughness={0.35} />
        </mesh>
    );
}

export default function Page() {
    return (
        <main className={css({ width: "100%", height: "100dvh" })}>
            <Canvas
                camera={{ position: [0, 0, 6], fov: 45 }}
                dpr={[1, 2]}
                aria-label="A rotating purple box lit by a point light"
            >
                <color attach="background" args={["#101018"]} />
                <ambientLight intensity={0.25} />
                <pointLight position={[4, 4, 4]} intensity={70} />
                <RotatingBox />
            </Canvas>
        </main>
    );
}
