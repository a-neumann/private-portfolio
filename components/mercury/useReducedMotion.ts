import { useEffect, useRef } from "react";

/**
 * Whether the visitor has asked for reduced motion, as a ref rather than state:
 * the frame loops read it every frame and nothing in the layout depends on it,
 * so a re-render would only rebuild geometry that looks the same.
 */
export default function useReducedMotion() {
    const reduced = useRef(false);
    useEffect(() => {
        const preference = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        const update = () => {
            reduced.current = preference.matches;
        };
        update();
        preference.addEventListener("change", update);
        return () => preference.removeEventListener("change", update);
    }, []);
    return reduced;
}
