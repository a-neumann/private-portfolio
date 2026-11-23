/**
 * The text the code overlay types: ten blocks of Rust and shell, written out in
 * full.
 *
 * They are hand-written rather than assembled from shapes and vocabulary because
 * assembled code has tells — a `sum` that is never declared, an error type spliced
 * out of two unrelated words — and the eye catches those long before it catches
 * the repetition the generator was there to hide. The generator bought variety and
 * paid for it with lines that were never quite real.
 *
 * Each block is one language, and most are fragments rather than files: several
 * stop mid-function, because that is what a screenful of scrollback looks like. The
 * identifiers come from the scene's own vocabulary (lattice, penumbra, vertex,
 * shader) so the passage at least belongs to this codebase.
 *
 * Nothing is longer than the panel is wide, so no line is ever cut mid-word.
 */
const blocks: readonly (readonly string[])[] = [
    [
        "    let mut lattice = Lattice::new(frames.len());",
        "    for (i, frame) in frames.iter().enumerate() {",
        "        let vertex = frame.anchor().unwrap_or(ZERO);",
        "        lattice.push(i, vertex.penumbra());",
        "    }",
        "    lattice.shrink_to_fit();",
    ],
    [
        "match self.registry {",
        "    None => return Ok(0),",
        "    Some(ref mut shard) if shard.len() > BATCH => {",
        "        shard.extend_from_slice(&buf[..BATCH]);",
        "        shard.flush()?;",
        "    }",
    ],
    [
        "#!/usr/bin/env bash",
        "set -euo pipefail",
        "",
        "for f in ./target/*.log; do",
        "    grep -c ERROR \"$f\" | awk '{ print $1 }'",
        "done",
    ],
    [
        "fn resample(shader: &Shader, dt: f32) -> f32 {",
        "    let scale = dt.recip().max(1.0);",
        "    let mut sum = 0.0;",
        "    for sample in shader.samples() {",
        "        sum += sample.weight * scale;",
        "    }",
        "    sum / shader.len().max(1) as f32",
        "}",
    ],
    [
        "    let (head, tail) = buffer.split_at(limit);",
        '    debug_assert!(!head.is_empty(), "empty frame");',
        "    self.cursor = tail.as_ptr() as usize - base;",
        "    Frame::new(head, self.epoch)",
    ],
    [
        "#[derive(Debug, Clone, Default)]",
        "pub(crate) struct Manifest {",
        "    pub frames: Vec<Frame>,",
        "    pub watermark: u64,",
    ],
    [
        "export RUST_BACKTRACE=1 CARGO_PROFILE=release",
        "cargo test --release -- --nocapture > test.log",
        "git log --oneline -n 12 --graph | head -20",
        "rsync -avz --delete ./dist/ deploy:/srv/ingest/",
    ],
    [
        "while read -r file; do",
        '    [[ "$file" =~ ^# ]] && continue',
        '    printf \'%-24s %s\\n\' "$file" "$(wc -l < "$file")"',
        "done < ./manifest.list",
    ],
    [
        "find ./src -name '*.rs' | xargs wc -l | tail -1",
        "awk '{ s += $1 } END { print s }' tiles.dat",
        "git diff --stat HEAD~1 | tail -3",
    ],
    [
        "        let Some(shard) = self.cache.get(key) else {",
        "            return self.fetch(key).await?;",
        "        };",
    ],
];

/**
 * How many line boxes the overlay has to render. Derived rather than written down,
 * so adding a longer block can never silently clip it.
 */
export const MAX_BLOCK_LINES = blocks.reduce(
    (longest, block) => Math.max(longest, block.length),
    0,
);

export type MercuryCodeScript = {
    /** The next block, at whatever length it happens to be. */
    nextBlock(): string[];
};

export default function createMercuryCodeScript(): MercuryCodeScript {
    // A shuffle bag rather than a fresh draw each time: with a pool this small,
    // plain picking repeats a block long before the pool has even been seen, and
    // that is precisely the repetition the eye is good at catching.
    let bag: number[] = [];
    let taken = 0;
    return {
        nextBlock() {
            if (taken === bag.length) {
                bag = blocks.map((_, index) => index);
                for (let last = bag.length - 1; last > 0; last--) {
                    const swap = Math.floor(Math.random() * (last + 1));
                    [bag[last], bag[swap]] = [bag[swap], bag[last]];
                }
                taken = 0;
            }
            return [...blocks[bag[taken++]]];
        },
    };
}
