import "./global.css";
import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";
import colorPalette from "./index/colorPalette";

const styles = stylex.create({
    root: { width: "100%", minHeight: "100dvh" },
});

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div
            {...stylex.props(styles.root)}
            style={
                {
                    "--focus-color": colorPalette.accent,
                    "--selection-color": colorPalette.textOnPageStrong,
                } as CSSProperties
            }
        >
            {children}
        </div>
    );
}
