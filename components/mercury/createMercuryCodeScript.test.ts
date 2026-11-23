/// <reference types="bun" />
import assert from "node:assert/strict";
import { test } from "bun:test";
import createMercuryCodeScript, {
    MAX_BLOCK_LINES,
} from "./createMercuryCodeScript";

// One turn of the shuffle bag, which is the whole corpus in some order.
const POOL = 10;
const cycle = () => {
    const script = createMercuryCodeScript();
    return Array.from({ length: POOL }, () => script.nextBlock());
};

// What the two languages look like from the outside, written here independently of
// the corpus so a block that quietly mixes them fails instead of reading as code.
const rustMarks = [
    "::",
    "fn ",
    "let ",
    "match ",
    "pub",
    "=>",
    "unwrap_or",
    "Vec<",
    "self.",
];
const shellMarks = [
    "$f",
    "$1",
    "awk",
    "done",
    "grep",
    "export",
    "git ",
    "rsync",
    "pipefail",
    "wc -l",
    "printf",
    "read -r",
];

test("the corpus is the shape the overlay is built around", () => {
    assert.deepEqual(
        cycle()
            .map((block) => block.length)
            .sort((a, b) => a - b),
        [3, 3, 4, 4, 4, 4, 6, 6, 6, 8],
    );
});

test("a turn of the bag shows every block exactly once", () => {
    assert.equal(new Set(cycle().map((block) => block.join("\n"))).size, POOL);
});

test("the bag refills rather than running out", () => {
    const script = createMercuryCodeScript();
    const twoTurns = Array.from({ length: POOL * 2 }, () => script.nextBlock());
    // Twenty panels, ten distinct: each block twice, not a fresh draw that would
    // leave some unseen and repeat others early.
    assert.equal(new Set(twoTurns.map((block) => block.join("\n"))).size, POOL);
});

test("a block never mixes the two languages", () => {
    for (const block of cycle()) {
        const text = block.join("\n");
        const rust = rustMarks.some((mark) => text.includes(mark));
        const shell = shellMarks.some((mark) => text.includes(mark));
        assert(rust !== shell, `not one language:\n${text}`);
    }
});

test("both languages show up", () => {
    const text = cycle().flat().join("\n");
    assert(
        rustMarks.some((mark) => text.includes(mark)),
        "no rust in the corpus",
    );
    assert(
        shellMarks.some((mark) => text.includes(mark)),
        "no shell in the corpus",
    );
});

test("nothing is left to substitute", () => {
    // These used to be shapes with {v} and {T} in them; a line pasted back from
    // there would type a literal brace pair onto the screen.
    const text = cycle().flat().join("\n");
    assert.equal(text.match(/\{(num|n|v|t|T|C|p)\}/g), null);
});

test("no line is wider than the panel it is typed into", () => {
    // The panel defaults to 52 columns, and a clipped line stops mid-word.
    for (const line of cycle().flat()) {
        assert(line.length <= 52, `${line.length} characters: ${line}`);
    }
});

test("indentation survives, which is what makes it read as code", () => {
    const indented = cycle()
        .flat()
        .filter((line) => line.startsWith("    "));
    assert(indented.length >= 10, `${indented.length} indented lines`);
});

test("the vocabulary belongs to the scene", () => {
    const text = cycle().flat().join("\n");
    for (const word of ["lattice", "penumbra", "vertex", "shader"])
        assert(text.includes(word), `${word} absent from the corpus`);
});

test("the overlay renders enough lines for the longest block", () => {
    assert.equal(
        MAX_BLOCK_LINES,
        Math.max(...cycle().map((block) => block.length)),
    );
});

test("handing out a block cannot corrupt the corpus", () => {
    const script = createMercuryCodeScript();
    const first = Array.from({ length: POOL }, () => script.nextBlock());
    const lengths = first.map((block) => block.length);
    for (const block of first) {
        block.length = 0;
        block.push("typed over");
    }
    const second = Array.from({ length: POOL }, () => script.nextBlock());
    assert.deepEqual(
        second.map((block) => block.length).sort((a, b) => a - b),
        lengths.sort((a, b) => a - b),
    );
});
