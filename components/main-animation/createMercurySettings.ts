import {
    defaultSectionSettings,
    type MercurySectionSettings,
} from "./createMercuryVolume";

export const MERCURY_MOBILE_RESOLUTION = 0.4;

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

/** Scene defaults live here; child components receive their settings explicitly. */
export default function createMercurySettings(): MercurySettings {
    return {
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
        shadowSoftness: 44,
        shadowSpacing: 4.5,
        shadowOffset: 45,
        codeColumns: 52,
        codeScale: 0.7,
        codeSpeed: 90,
        codeHold: 1,
        codeFade: 0.2,
        codeGap: 4,
        dissolveStrength: 0.8,
        dissolveSize: 10,
        ...defaultSectionSettings(),
    };
}
