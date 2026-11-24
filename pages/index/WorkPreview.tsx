import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";

const styles = stylex.create({
    preview: {
        display: "grid",
        gridTemplateColumns: "36% 64%",
        height: "clamp(120px, 18vw, 185px)",
        overflow: "hidden",
        marginTop: "0.9rem",
        backgroundColor: colors.preview,
    },
    panel: {
        display: "flex",
        flexDirection: "column",
        gap: "0.7rem",
        padding: "0.5rem",
        color: colors.previewText,
        fontSize: "0.55rem",
    },
    value: { fontSize: "0.85rem", color: colors.previewDark },
    rule: { height: 3, width: "75%", backgroundColor: colors.previewRule },
    shortRule: { width: "55%" },
    map: {
        display: "grid",
        placeItems: "center",
        backgroundColor: colors.previewMap,
        backgroundImage:
            "linear-gradient(125deg, transparent 46%, #8ba5ae 47% 53%, transparent 54%), repeating-linear-gradient(30deg, transparent 0 14px, #b9ae89 15px 18px)",
    },
    mapLabel: {
        paddingTop: "0.2rem",
        paddingBottom: "0.2rem",
        paddingLeft: "0.5rem",
        paddingRight: "0.5rem",
        backgroundColor: colors.previewMapLabel,
        color: colors.white,
    },
});

export default function WorkPreview() {
    return (
        <div
            {...stylex.props(styles.preview)}
            aria-label="Example project preview"
            role="img"
        >
            <div {...stylex.props(styles.panel)}>
                <span>syte / pay</span>
                <strong {...stylex.props(styles.value)}>269 m²</strong>
                <i {...stylex.props(styles.rule)} />
                <i {...stylex.props(styles.rule)} />
                <i {...stylex.props(styles.rule, styles.shortRule)} />
            </div>
            <div {...stylex.props(styles.map)}>
                <span {...stylex.props(styles.mapLabel)}>+</span>
            </div>
        </div>
    );
}
