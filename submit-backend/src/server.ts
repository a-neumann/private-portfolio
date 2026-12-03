import { createChallenge, verifySolution } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import type { Payload } from "altcha-lib/types";
import nodemailer from "nodemailer";
import { z } from "zod";

const env = z
    .object({
        ALTCHA_SECRET: z.string().min(32),
        ALLOWED_ORIGIN: z.url(),
        SMTP_HOST: z.string().min(1),
        SMTP_PORT: z.coerce.number().int().positive().default(587),
        SMTP_USER: z.string().min(1),
        SMTP_PASSWORD: z.string().min(1),
        MAIL_FROM: z.email(),
        MAIL_TO: z.email(),
        PORT: z.coerce.number().int().positive().default(8080),
    })
    .parse(process.env);

const contactSchema = z.object({
    name: z.string().trim().min(2).max(200),
    company: z.string().trim().max(200),
    reach: z.string().trim().min(3).max(300),
    topic: z.string().trim().min(3).max(4000),
    intent: z.enum(["project", "consultancy", "job"]),
    altcha: z.string().min(1).max(10000),
});

const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465 || env.SMTP_PORT === 2465,
    requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
});

Bun.serve({
    port: env.PORT,
    async fetch(request) {
        const origin = request.headers.get("origin");
        const headers = new Headers({
            Vary: "Origin",
            "Cache-Control": "no-store",
        });

        if (origin === env.ALLOWED_ORIGIN) {
            headers.set("Access-Control-Allow-Origin", origin);
            headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            headers.set("Access-Control-Allow-Headers", "Content-Type");
        }

        const respond = (body: object, status = 200) =>
            Response.json(body, { status, headers });

        if (request.method === "OPTIONS")
            return new Response(null, { status: 204, headers });

        const path = new URL(request.url).pathname;

        if (path === "/health" && request.method === "GET")
            return respond({ ok: true });

        if (origin !== env.ALLOWED_ORIGIN)
            return respond({ error: "Forbidden" }, 403);

        if (path === "/challenge" && request.method === "GET") {
            const challenge = await createChallenge({
                algorithm: "PBKDF2/SHA-256",
                cost: 1000,
                deriveKey,
                hmacSignatureSecret: env.ALTCHA_SECRET,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            });

            return respond(challenge);
        }

        if (path !== "/submit" || request.method !== "POST")
            return respond({ error: "Not found" }, 404);

        if (
            !request.headers.get("content-type")?.startsWith("application/json")
        )
            return respond({ error: "Invalid content type" }, 415);

        try {
            if (Number(request.headers.get("content-length")) > 16384)
                return respond({ error: "Request too large" }, 413);

            const bytes = await request.arrayBuffer();

            if (bytes.byteLength > 16384)
                return respond({ error: "Request too large" }, 413);

            const parsed = contactSchema.safeParse(
                JSON.parse(new TextDecoder().decode(bytes)),
            );

            if (!parsed.success)
                return respond({ error: "Invalid request" }, 400);

            const { altcha, ...contact } = parsed.data;
            const payload = JSON.parse(atob(altcha)) as Payload;
            const result = await verifySolution({
                ...payload,
                deriveKey,
                hmacSignatureSecret: env.ALTCHA_SECRET,
            });

            if (!result.verified)
                return respond({ error: "Verification failed" }, 400);

            await transport.sendMail({
                from: env.MAIL_FROM,
                to: env.MAIL_TO,
                subject: "New portfolio contact request",
                text: `Name: ${contact.name}\nCompany: ${contact.company}\nContact: ${contact.reach}\nIntent: ${contact.intent}\n\n${contact.topic}`,
            });

            return respond({ ok: true });
        } catch (error) {
            console.error(
                "Contact submission failed",
                error instanceof Error ? error.message : "unknown error",
            );
            return respond({ error: "Unable to submit request" }, 400);
        }
    },
});
console.log(`Contact service listening on port ${env.PORT}`);
