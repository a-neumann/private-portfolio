/// <reference types="bun" />
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "bun:test";
import { MERCURY_TIME_PERIOD } from "./mercuryShaders";

/**
 * The frame loop folds the clock back on itself every MERCURY_TIME_PERIOD seconds,
 * which is only invisible if the fold lands on a whole number of turns of every
 * sine the clock reaches. The frequencies live inside GLSL strings, where no type
 * can see them, so the source is read back and they are taken out of it: a new one
 * that does not divide the period would turn the fold into a jump every ten
 * minutes, which is hard to notice and easy to write.
 */
const source = readFileSync(
    new URL("./mercuryShaders.ts", import.meta.url),
    "utf8",
);

// The clock reaches the sines directly, and again folded into `wave`, which the
// wave terms then scale by a factor of their own.
const wave = source.match(/float wave = [^;]*?uTime \* ([\d.]+)/);
assert(wave, "no wave term carrying uTime was found");
const waveFrequency = Number(wave[1]);
const frequencies = [
    ...[...source.matchAll(/uTime \* ([\d.]+)/g)].map((found) =>
        Number(found[1]),
    ),
    ...[...source.matchAll(/wave \* ([\d.]+)/g)].map(
        (found) => Number(found[1]) * waveFrequency,
    ),
];

test("the clock's frequencies were found", () => {
    assert(
        frequencies.length >= 5,
        `only ${frequencies.length}: ${frequencies.join(", ")}`,
    );
});

test("folding the clock lands on a whole number of turns", () => {
    for (const frequency of frequencies) {
        const turns = (MERCURY_TIME_PERIOD * frequency) / (Math.PI * 2);
        assert(
            Math.abs(turns - Math.round(turns)) < 1e-9,
            `a frequency of ${frequency} is ${turns} turns per fold`,
        );
    }
});
