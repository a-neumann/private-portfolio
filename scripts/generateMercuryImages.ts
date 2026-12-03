import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { dev } from "vike/api";

const views = [
    { name: "landscape", width: 1440, height: 900, scale: 1 },
    { name: "portrait", width: 430, height: 932, scale: 2 },
];

const { viteServer } = await dev({
    viteConfig: { server: { host: "127.0.0.1", port: 0 } },
});

try {
    const address = viteServer.httpServer?.address();
    if (!address || typeof address === "string") {
        throw new Error("Could not find the Mercury capture server port.");
    }

    const browser = await chromium.launch({
        args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    });

    try {
        const output = new URL("../public/mercury/", import.meta.url);
        const images: { filename: string; bytes: Buffer }[] = [];

        for (const { name, width, height, scale } of views) {
            const page = await browser.newPage({
                viewport: { width, height },
                deviceScaleFactor: scale,
                reducedMotion: "reduce",
            });
            page.on("pageerror", (error) => console.error(error));
            await page.goto(
                `http://127.0.0.1:${address.port}/?mercury-capture&mercury-loading`,
            );

            const image = await page
                .locator("[data-mercury-ready] canvas")
                .evaluate(
                    (canvas: HTMLCanvasElement) => {
                        // A tiny readback catches blank frames and opaque backgrounds.
                        const sample = document.createElement("canvas");
                        sample.width = sample.height = 32;
                        const context = sample.getContext("2d");
                        if (!context)
                            throw new Error("Could not inspect the capture.");
                        context.drawImage(canvas, 0, 0, 32, 32);
                        const { data } = context.getImageData(0, 0, 32, 32);
                        const alpha = data.filter(
                            (_, index) => index % 4 === 3,
                        );
                        if (!alpha.includes(0) || !alpha.includes(255)) {
                            throw new Error(
                                "Expected transparent pixels and a visible scene.",
                            );
                        }
                        return canvas.toDataURL("image/webp", 0.9);
                    },
                    undefined,
                    { timeout: 45_000 },
                );

            const prefix = "data:image/webp;base64,";
            if (!image.startsWith(prefix)) {
                throw new Error(
                    "Chromium could not encode the capture as WebP.",
                );
            }
            images.push({
                filename: `${name}-loading.webp`,
                bytes: Buffer.from(image.slice(prefix.length), "base64"),
            });
            await page.close();
        }

        await mkdir(output, { recursive: true });
        for (const { filename, bytes } of images) {
            await writeFile(new URL(filename, output), bytes);
            console.log(
                `Generated public/mercury/${filename} (${bytes.length} bytes)`,
            );
        }
    } finally {
        await browser.close();
    }
} catch (error) {
    console.error(error);
    process.exitCode = 1;
} finally {
    await viteServer.close();
}
