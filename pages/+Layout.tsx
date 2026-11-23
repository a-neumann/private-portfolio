import "./Layout.css";
import { css } from "../styled-system/css";

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div
            className={css({
                width: "100%",
                minHeight: "100dvh",
            })}
        >
            {children}
        </div>
    );
}
