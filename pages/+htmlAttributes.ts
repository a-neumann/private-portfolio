import * as stylex from "@stylexjs/stylex";
import { breakpoints } from "./breakpoints.stylex";

const styles = stylex.create({
    html: { fontSize: { [breakpoints.mobile]: "120%" } },
});

export default { class: stylex.props(styles.html).className };
