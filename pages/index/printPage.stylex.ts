import * as stylex from "@stylexjs/stylex";

export const printPage = stylex.defineMarker();

export const printConditions = stylex.defineConsts({
    cv: "has(#print-cv:target)",
});
