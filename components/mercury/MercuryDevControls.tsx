import GUI from "lil-gui";
import { useEffect, useRef } from "react";
import { css } from "../../styled-system/css";

export type MercurySettings = {
    blockDensity: number;
    blockLife: number;
    flowSpeed: number;
    waveAmp: number;
    pointerResetSpeed: number;
    twist: number;
    resolution: number;
    zoom: number;
    lightIntensity: number;
    wireframe: boolean;
};

// Development-only lil-gui panel. The GUI owns a mutable copy of the
// settings and pushes it back through onChange, so React stays the single
// source of truth for the scene while lil-gui handles the widgets.
export default function MercuryDevControls({
    settings,
    onChange,
}: {
    settings: MercurySettings;
    onChange: (settings: MercurySettings) => void;
}) {
    const container = useRef<HTMLDivElement>(null);
    const params = useRef({ ...settings }).current;
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        if (!container.current) return;
        const gui = new GUI({ container: container.current, title: "Mercury" });
        const sync = () => onChangeRef.current({ ...params });
        gui.add(params, "blockDensity", 0, 1, 0.01).onChange(sync);
        gui.add(params, "blockLife", 0.5, 5, 0.1).onChange(sync);
        gui.add(params, "flowSpeed", 0, 10, 0.05).onChange(sync);
        gui.add(params, "waveAmp", 0, 2, 0.05).onChange(sync);
        // Ease-back speed of the pointer focus when the cursor leaves the
        // flow; the cursor tracking itself stays fixed and snappy.
        gui.add(params, "pointerResetSpeed", 0.2, 10, 0.1).onChange(sync);
        gui.add(params, "twist", -1, 1, 0.01).onChange(sync);
        // Rebuilding the mesh is expensive, so resolution applies on release.
        gui.add(params, "resolution", 0.25, 1, 0.05).onFinishChange(sync);
        gui.add(params, "zoom", 30, 140, 1).onChange(sync);
        gui.add(params, "lightIntensity", 0, 5, 0.1).onChange(sync);
        gui.add(params, "wireframe").onChange(sync);
        return () => gui.destroy();
    }, [params]);

    return (
        <div
            ref={container}
            className={css({
                position: "fixed",
                top: "1rem",
                right: "1rem",
                zIndex: 1,
            })}
        />
    );
}
