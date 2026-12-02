import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";

export type WorkImage = { src: string; alt: string };

const styles = stylex.create({
    preview: {
        display: "block",
        width: "100%",
        height: "clamp(120px, 18vw, 185px)",
        marginTop: "0.9rem",
        backgroundColor: colors.surfacePreviewPlaceholder,
        objectFit: "contain",
    },
});

export default function WorkPreview({ image }: { image: WorkImage }) {
    return (
        <img
            {...stylex.props(styles.preview)}
            src={image.src}
            alt={image.alt}
            loading="lazy"
        />
    );
}
