import { useEffect, useRef, type RefObject } from "react";
import * as stylex from "@stylexjs/stylex";
import { colors } from "../../pages/index/colors.stylex";
import createMercuryCodeScript, {
    MAX_BLOCK_LINES,
} from "./createMercuryCodeScript";
import useReducedMotion from "./useReducedMotion";
import { breakpoints } from "../../pages/breakpoints.stylex";

const CARET_PERIOD = 0.5;
// A thin block, not a full one: the caret is there to say "this is being typed",
// not to be read.
const CARET = "▍";

const clamp = (value: number, low: number, high: number) =>
    Math.min(Math.max(value, low), high);

// Small on purpose: the block is meant to be noticed the way a stray process is,
// not read.
const BASE_FONT_PX = 7;

const styles = stylex.create({
    layer: {
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 1,
        margin: 0,
        pointerEvents: "none",
        userSelect: "none",
        whiteSpace: "pre",
        overflow: "hidden",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
        fontSize: `${BASE_FONT_PX}px`,
        lineHeight: 1.45,
        letterSpacing: "0.01em",
        opacity: 0,
        // The same ease carries a panel in and out, which is what makes the exit read
        // as a fade rather than as a cut.
        transition: "opacity 240ms linear",
    },

    // The background belongs to the line, not the panel: fit-content pulls it in to
    // the last character typed, and the leading spaces of an indented line are inside
    // it because white-space is pre.
    line: {
        display: "none",
        width: "fit-content",
        // A block can carry a deliberate blank line; with no text in it there is no
        // line box to give it height, so it would collapse and the gap be lost.
        minHeight: "1.45em",
        color: colors.textHighContrast,
        backgroundColor: colors.surfaceContrast,
    },
    activeLine: {
        color: colors.textOnPageStrong,
        backgroundColor: colors.surfaceCursor,
    },
});

const restingInkClass = stylex.props(styles.line).className ?? "";
const activeInkClass =
    stylex.props(styles.line, styles.activeLine).className ?? "";

const ink = (node: HTMLDivElement, active: boolean) => {
    node.className = active ? activeInkClass : restingInkClass;
};

/**
 * Where the flow currently is, in CSS pixels. Asked once per panel rather than
 * tracked every frame: the scene answers by projecting a point of its own ribbon,
 * so the overlay never needs to know how the volume is laid out, how the group is
 * transformed, or where the camera is.
 */
export type MercuryCodeAnchor = () => { x: number; y: number } | null;

type Props = {
    /** Where the flow is; a panel waits for it rather than guessing. */
    anchor?: RefObject<MercuryCodeAnchor | null>;
    /** Keep mobile panels below this element. */
    clearAbove?: RefObject<HTMLElement | null>;
    /** Panel width in characters. Longer lines are clipped, as in a terminal. */
    columns: number;
    /** Text size, as a multiple of ten pixels. */
    scale: number;
    /** Characters a second while typing. */
    speed: number;
    /** Seconds a finished panel sits on screen before it fades. */
    hold: number;
    /** Seconds the fade in and out takes. */
    fade: number;
    /** Seconds of bare screen between panels. */
    gap: number;
};

/**
 * Code typed onto the screen: a few lines of white on black that grow as they are
 * written, wrap, hold, and then fade. Only the text is backed — each line's strip
 * ends at its last character — and the line currently being written is inverted to
 * black on acid green.
 *
 * It is a layer over the canvas rather than geometry in the scene. Nothing here is
 * projected, transformed, or uploaded: the browser lays out real monospace text,
 * which is both sharper and cheaper than anything the renderer could do with a
 * texture. The text stays flat and horizontal; what ties it to the flow is where
 * the blocks appear — each one starts on the ribbon itself, and the ribbon curves
 * enough that a run of them reads as scattered along it rather than stacked.
 *
 * The lifecycle runs on its own animation frame and writes text straight into the
 * DOM, so typing never costs a React render.
 */
export default function MercuryCodeOverlay({
    anchor,
    clearAbove,
    columns,
    scale,
    speed,
    hold,
    fade,
    gap,
}: Props) {
    const box = useRef<HTMLDivElement>(null);
    const reduced = useReducedMotion();
    // Read by the frame loop rather than closed over, so moving a slider changes
    // what the next frame does without restarting the lifecycle.
    const settings = useRef({
        columns,
        scale,
        speed,
        hold,
        fade,
        gap,
    });
    settings.current = {
        columns,
        scale,
        speed,
        hold,
        fade,
        gap,
    };

    useEffect(() => {
        const host = box.current;
        if (!host) return;
        const rows = Array.from(
            host.querySelectorAll<HTMLDivElement>("[data-line]"),
        );
        const script = createMercuryCodeScript();
        const applied = { scale: -1, columns: -1, fade: -1 };
        let block: string[] = [];
        let phase = "waiting";
        let timer = settings.current.gap * (0.5 + Math.random());
        let budget = 0;
        let row = 0;
        let typed = 0;
        let blink = 0;
        let caretOn = true;
        let previous = performance.now();

        // The anchor is the start of the first line, so the block hangs below and
        // to the right of wherever the ribbon was sampled. The jitter keeps two
        // panels drawn from the same stretch of flow from landing on one another,
        // and the clamp only bites at the tips, where the ribbon runs near an edge.
        const place = (point: { x: number; y: number }, rowCount: number) => {
            const edge = 12;
            const boxWide = host.offsetWidth;
            // The line boxes, which is a hair more than the ink covers.
            const boxTall =
                rowCount * 1.45 * BASE_FONT_PX * settings.current.scale;
            const mobile = window.matchMedia(breakpoints.mobileQuery).matches;
            const minTop = mobile
                ? Math.max(
                      window.innerHeight / 3,
                      (clearAbove?.current?.getBoundingClientRect().bottom ??
                          0) -
                          (host.parentElement?.getBoundingClientRect().top ??
                              0) +
                          16,
                  )
                : edge;
            host.style.left = `${clamp(
                point.x + (Math.random() - 0.5) * 64,
                edge,
                window.innerWidth - edge - boxWide,
            )}px`;
            host.style.top = `${clamp(
                point.y + (Math.random() - 0.5) * 44,
                minTop,
                Math.max(minTop, window.innerHeight - edge - boxTall),
            )}px`;
        };

        const draw = () => {
            rows[row].textContent =
                (block[row] ?? "").slice(0, typed) + (caretOn ? CARET : "");
        };

        const step = (now: number) => {
            const delta = Math.min((now - previous) / 1000, 0.25);
            previous = now;
            const next = settings.current;
            if (
                applied.scale !== next.scale ||
                applied.columns !== next.columns ||
                applied.fade !== next.fade
            ) {
                applied.scale = next.scale;
                applied.columns = next.columns;
                applied.fade = next.fade;
                host.style.fontSize = `${BASE_FONT_PX * next.scale}px`;
                host.style.width = `${next.columns}ch`;
                // The same setting drives the CSS ease and the time spent in the
                // vanishing phase, so a slow fade is given the time to finish.
                host.style.transitionDuration = `${next.fade * 1000}ms`;
            }
            if (reduced.current) {
                host.style.opacity = "0";
                return;
            }
            blink += delta;
            const on = blink % (CARET_PERIOD * 2) < CARET_PERIOD;
            if (on !== caretOn) {
                caretOn = on;
                if (phase === "typing") draw();
            }

            if (phase === "waiting") {
                timer -= delta;
                if (timer > 0) return;
                const point = anchor?.current?.();
                if (!point) {
                    // The scene has not mounted yet, so ask again shortly rather
                    // than fall back to a position that ignores the flow.
                    timer = 0.3;
                    return;
                }
                block = script.nextBlock();
                rows.forEach((node, index) => {
                    node.style.display =
                        index < block.length ? "block" : "none";
                    node.textContent = "";
                    ink(node, index === 0);
                });
                place(point, block.length);
                // Fully present while it is being read; only the fade takes it away.
                host.style.opacity = "1";
                row = 0;
                typed = 0;
                budget = 0;
                phase = "typing";
            } else if (phase === "typing") {
                budget += delta * next.speed;
                while (budget >= 1) {
                    budget -= 1;
                    const text = block[row] ?? "";
                    if (typed >= text.length) {
                        rows[row].textContent = text;
                        ink(rows[row], false);
                        row++;
                        typed = 0;
                        if (row >= block.length) {
                            phase = "holding";
                            timer = next.hold;
                            return;
                        }
                        ink(rows[row], true);
                    } else {
                        typed++;
                    }
                    draw();
                }
            } else if (phase === "holding") {
                timer -= delta;
                if (timer > 0) return;
                host.style.opacity = "0";
                phase = "vanishing";
                timer = next.fade;
            } else {
                timer -= delta;
                if (timer <= 0) {
                    phase = "waiting";
                    timer = next.gap * (0.5 + Math.random());
                }
            }
        };

        let frame = requestAnimationFrame(function tick(now) {
            step(now);
            frame = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(frame);
    }, [anchor, clearAbove]);

    return (
        <div ref={box} {...stylex.props(styles.layer)} aria-hidden>
            {/* The longest block's worth of lines; a panel uses fewer and hides the
                rest, so the black backing is never taller than the text on it. */}
            {Array.from({ length: MAX_BLOCK_LINES }, (_, index) => (
                <div key={index} data-line {...stylex.props(styles.line)} />
            ))}
        </div>
    );
}
