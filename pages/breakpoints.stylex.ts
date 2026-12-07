import * as stylex from "@stylexjs/stylex";

const mobileWidth = "700px";
const mobileQuery = `(max-width: ${mobileWidth})`;

export const breakpoints = stylex.defineConsts({
    mobile: `@media screen and ${mobileQuery}`,
    desktop: `@media screen and (width > ${mobileWidth})`,
    mobileQuery,
    mobilePortraitQuery: `${mobileQuery} and (orientation: portrait)`,
});
