import GUI from "lil-gui";
import { useEffect, useRef } from "react";
import { css } from "../../styled-system/css";
import {
    defaultSectionSettings,
    mercurySections,
    type MercurySectionSettings,
} from "./createMercuryVolume";

export type MercurySettings = {
    blockDensity: number;
    blockLife: number;
    flowSpeed: number;
    waveAmp: number;
    pullWobble: number;
    pullRadius: number;
    pullStretch: number;
    pointerResetSpeed: number;
    blockBevel: number;
    twist: number;
    resolution: number;
    zoom: number;
    lightIntensity: number;
    wireframe: boolean;
    shadowOpacity: number;
    shadowSoftness: number;
    shadowSpacing: number;
    shadowOffset: number;
    codeColumns: number;
    codeScale: number;
    codeSpeed: number;
    codeHold: number;
    codeFade: number;
    codeGap: number;
    dissolveStrength: number;
    dissolveSize: number;
} & MercurySectionSettings;

// The panel owns the ranges, so it owns the starting values too: a slider and
// its default can never disagree by being maintained in two files.
export const defaultMercurySettings = (): MercurySettings => ({
    blockDensity: 0.12,
    blockLife: 2,
    flowSpeed: 2.5,
    waveAmp: 1.4,
    pullWobble: 0.3,
    pullRadius: 5,
    pullStretch: 1,
    pointerResetSpeed: 0.35,
    blockBevel: 0.05,
    twist: 0.25,
    resolution: 0.6,
    zoom: 70,
    lightIntensity: 2,
    wireframe: false,
    shadowOpacity: 1,
    shadowSoftness: 40,
    shadowSpacing: 4.5,
    shadowOffset: 45,
    codeColumns: 52,
    codeScale: 0.7,
    codeSpeed: 90,
    codeHold: 1,
    codeFade: 0.2,
    codeGap: 4,
    dissolveStrength: 1,
    dissolveSize: 6,
    ...defaultSectionSettings(),
});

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
        // Edge thickness of the block bevel, as a fraction of the block size;
        // 0 is the hard box, 0.5 rounds the block into a pillow.
        gui.add(params, "blockBevel", 0, 0.5, 0.01).onChange(sync);
        gui.add(params, "twist", -1, 1, 0.01).onChange(sync);
        // Rebuilding the mesh is expensive, so resolution applies on release.
        gui.add(params, "resolution", 0.25, 1, 0.05).onFinishChange(sync);
        gui.add(params, "zoom", 30, 140, 1).onChange(sync);
        gui.add(params, "lightIntensity", 0, 5, 0.1).onChange(sync);
        gui.add(params, "wireframe").onChange(sync);
        const shadow = gui.addFolder("Dot shadow");
        shadow.add(params, "shadowOpacity", 0, 1, 0.01).onChange(sync);
        shadow.add(params, "shadowSoftness", 4, 60, 1).onChange(sync);
        shadow.add(params, "shadowSpacing", 3, 10, 0.25).onChange(sync);
        shadow.add(params, "shadowOffset", 0, 90, 1).onChange(sync);
        shadow.close();
        const dissolve = gui.addFolder("Pixel dissolve");
        dissolve.add(params, "dissolveStrength", 0, 1.5, 0.01).onChange(sync);
        dissolve.add(params, "dissolveSize", 2, 12, 0.5).onChange(sync);
        dissolve.close();
        // The code overlay is a plain layer over the canvas: horizontal text on a
        // small black block, spawned wherever the ribbon happens to be. Everything
        // but the block's own size applies live.
        const code = gui.addFolder("Code");
        code.add(params, "codeColumns", 16, 56, 1).onChange(sync);
        code.add(params, "codeScale", 0.5, 2.5, 0.05).onChange(sync);
        code.add(params, "codeSpeed", 4, 90, 1).onChange(sync);
        code.add(params, "codeHold", 0.2, 10, 0.1).onChange(sync);
        code.add(params, "codeFade", 0.05, 2, 0.05).onChange(sync);
        code.add(params, "codeGap", 0, 14, 0.1).onChange(sync);
        code.close();
        // Touch response. Wobble is how long the ribbon rings after being let
        // go; radius is how wide a region of it a grab owns; stretch is how far
        // that region runs ahead of and behind the cursor, which is what makes
        // neighbouring sections come along rather than stay put.
        const touch = gui.addFolder("Touch");
        touch.add(params, "pullWobble", 0, 1, 0.01).onChange(sync);
        touch.add(params, "pullRadius", 0.8, 5, 0.05).onChange(sync);
        touch.add(params, "pullStretch", 0, 1, 0.01).onChange(sync);
        // Every section of the resting volume exposes its thickness and bowl;
        // the rest of its shape stays authored in createMercuryVolume.
        const sections = gui.addFolder("Sections");
        mercurySections.forEach((_, index) => {
            const folder = sections.addFolder(`Section ${index + 1}`);
            folder
                .add(params, `section${index + 1}Thickness`, 0, 1, 0.005)
                .onChange(sync);
            folder
                .add(params, `section${index + 1}Bowl`, 0, 1, 0.01)
                .onChange(sync);
        });
        // Twenty-two more sliders would push the panel off screen, so the
        // section folders start collapsed.
        sections.close();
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
