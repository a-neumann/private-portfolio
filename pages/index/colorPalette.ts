import { colord, extend } from "colord";
import mixPlugin from "colord/plugins/mix";
import type {} from "@stylexjs/stylex/lib/types/StyleXTypes";

extend([mixPlugin]);

const textOnPageStrong = colord("#111111");
const textHighContrast = colord("#ffffff");
const surfacePage = colord("#d6d6d6");
const accent = colord("#47ff6c");
const surfaceSection = textOnPageStrong.mix(textHighContrast, 0.06, "rgb");
const surfaceRaised = surfaceSection.mix(textHighContrast, 0.05, "rgb");
const textOnSection = surfacePage.mix(surfaceSection, 0.1, "rgb");
const mercuryLightKey = colord({ ...surfacePage.toHsv(), v: 100 });

// RGB mixing keeps surface and text shades on the same base neutral scale.
// StyleX and the 3D scene share these resolved hex values.
const colorPalette = {
    textOnPageStrong: textOnPageStrong.toHex(),
    surfaceContrast: textOnPageStrong.toHex(),
    textOnPage: surfaceSection.toHex(),
    surfaceSection: surfaceSection.toHex(),
    surfaceRaised: surfaceRaised.toHex(),
    surfaceField: surfaceSection.mix(textOnPageStrong, 0.6, "rgb").toHex(),
    surfaceHover: surfaceRaised.toHex(),
    borderSection: surfaceSection.mix(textHighContrast, 0.15, "rgb").toHex(),
    textOnSection: textOnSection.toHex(),
    textField: textOnSection.toHex(),
    textOnSectionSoft: textOnSection.toHex(),
    textOnSectionMuted: surfacePage.mix(surfaceSection, 0.45, "rgb").toHex(),
    surfacePreviewPlaceholder: surfacePage
        .mix(surfaceSection, 0.45, "rgb")
        .toHex(),
    textPlaceholder: surfacePage.mix(surfaceSection, 0.5, "rgb").toHex(),
    accent: accent.toHex(),
    error: colord({ ...accent.toHsv(), h: 0, s: 40 }).toHex(),
    surfacePage: surfacePage.toHex(),
    textOnSectionStrong: surfacePage.toHex(),
    surfaceWorkCard: surfacePage.mix(textOnPageStrong, 0.05, "rgb").toHex(),
    textWorkMuted: surfacePage.mix(textOnPageStrong, 0.5, "rgb").toHex(),
    borderWork: surfacePage.mix(textOnPageStrong, 0.6, "rgb").toHex(),
    textPreview: surfacePage.mix(textOnPageStrong, 0.55, "rgb").toHex(),
    surfacePreview: surfacePage.mix(textOnPageStrong, 0.85, "rgb").toHex(),
    borderPreview: surfacePage.mix(textHighContrast, 0.2, "rgb").toHex(),
    textHighContrast: textHighContrast.toHex(),
    surfaceCursor: textHighContrast.toHex(),
    // Warm studio lights and metal inherit the page hue; a trace of accent
    // gives the reflection dome a subtle connection to the highlight color.
    mercurySurface: mercuryLightKey.mix(textHighContrast, 0.1, "rgb").toHex(),
    mercuryLightKey: mercuryLightKey.toHex(),
    mercuryLightFill: mercuryLightKey.mix(textHighContrast, 0.7, "rgb").toHex(),
    mercuryLightRim: mercuryLightKey.mix(textHighContrast, 0.3, "rgb").toHex(),
    mercuryLightBounce: surfacePage
        .saturate(0.1)
        .mix(textHighContrast, 0.2, "rgb")
        .toHex(),
    mercuryLightFlag: surfacePage.mix(textOnPageStrong, 0.98, "rgb").toHex(),
    mercuryEnvironment: surfacePage.mix(accent, 0.05, "rgb").toHex(),
    mercuryShadow: surfacePage.mix(textOnPageStrong, 0.93, "rgb").toHex(),
} as const;

declare module "@stylexjs/stylex/lib/types/StyleXTypes" {
    interface Register {
        env: { colorPalette: typeof colorPalette };
    }
}

export default colorPalette;
