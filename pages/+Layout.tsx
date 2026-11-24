import "./global.css";
import * as stylex from "@stylexjs/stylex";

const styles = stylex.create({
    root: { width: "100%", minHeight: "100dvh" },
});

export default function Layout({ children }: { children: React.ReactNode }) {
    return <div {...stylex.props(styles.root)}>{children}</div>;
}
