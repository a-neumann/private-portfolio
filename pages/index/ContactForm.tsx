import { zodResolver } from "@hookform/resolvers/zod";
import * as stylex from "@stylexjs/stylex";
import { createElement, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import MercuryButtonFill from "../../components/MercuryButtonFill";
import { colors } from "./colors.stylex";
import ContactIntentField from "./ContactIntentField";

const contactSchema = z.object({
    name: z.string().trim().min(2, "Please enter your name."),
    company: z.string(),
    reach: z.string().trim().min(3, "Please add a way to reach you."),
    topic: z.string().trim().min(3, "Please describe your project or idea"),
    intent: z.enum(["project", "consultancy", "job"]),
});
type ContactValues = z.infer<typeof contactSchema>;

const styles = stylex.create({
    form: { maxWidth: 1100 },
    fields: {
        display: "grid",
        gridTemplateColumns: {
            default: "1fr 1fr",
            "@media (max-width: 700px)": "1fr",
        },
        gap: { default: "2rem", "@media (max-width: 700px)": "0.85rem" },
    },
    textFields: { display: "grid", gap: "0.85rem" },
    field: {
        display: "grid",
        gap: "1rem",
        paddingTop: "1rem",
        paddingRight: "1.25rem",
        paddingBottom: "1rem",
        paddingLeft: "1.25rem",
        backgroundColor: colors.surfaceField,
        borderWidth: 0,
        color: colors.textField,
        fontSize: "0.84rem",
        fontWeight: 400,
    },
    input: {
        minWidth: 0,
        width: "100%",
        backgroundColor: "transparent",
        color: { default: colors.textHighContrast, ":focus": colors.accent },
        borderWidth: 0,
        paddingTop: "0.15rem",
        paddingBottom: "0.15rem",
        outline: "none",
        "::placeholder": { color: colors.textHighContrast, opacity: 0.1 },
    },
    error: { color: colors.error, fontSize: "0.72rem" },
    submit: {
        display: "inline-block",
        textDecoration: "none",
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        backgroundColor: "transparent",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: {
            default: colors.borderSection,
            ":hover": "#b4c2c5",
            ":focus-visible": "#b4c2c5",
        },
        color: {
            default: colors.textOnSection,
            ":hover": colors.textOnPageStrong,
            ":focus-visible": colors.textOnPageStrong,
        },
        transition: "border-color 180ms ease, color 180ms ease",
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
        fontSize: "0.84rem",
        fontWeight: 400,
        paddingTop: "1rem",
        paddingRight: "1.25rem",
        paddingBottom: "1rem",
        paddingLeft: "1.25rem",
        marginTop: "2rem",
    },
    submitText: {
        position: "relative",
        zIndex: 1,
        color: colors.textOnSectionStrong,
        mixBlendMode: "difference",
    },
    note: { color: colors.textOnSection, fontSize: "0.8rem", lineHeight: 1.5 },
});

export default function ContactForm() {
    const [status, setStatus] = useState<
        "idle" | "sending" | "sent" | "error" | "verification"
    >("idle");
    const [widgetKey, setWidgetKey] = useState(0);
    const backendUrl = import.meta.env.VITE_SUBMIT_BACKEND_URL?.replace(
        /\/$/,
        "",
    );
    useEffect(() => {
        if (__USE_ALTCHA__ && backendUrl) void import("altcha");
    }, [backendUrl]);
    const {
        register,
        control,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm<ContactValues>({
        resolver: zodResolver(contactSchema),
        defaultValues: {
            name: "",
            company: "",
            reach: "",
            topic: "",
            intent: "project",
        },
    });
    const values = watch();
    const intent = {
        project: "a freelance project",
        consultancy: "a freelance consultancy",
        job: "an open position",
    }[values.intent];
    const company = values.company.trim()
        ? ` from ${values.company.trim()}`
        : "";
    const mailBody = `Hi Andy,\n\nmy name is ${values.name.trim()}${company}. I want to get in touch with you about ${intent}.\n\n${values.topic.trim()}\n\nYou can reach me at: ${values.reach.trim()}\n\nBest,\n${values.name.trim()}`;
    const mailto = `mailto:portfolio@andreasneumann.biz?subject=${encodeURIComponent("New portfolio contact request")}&body=${encodeURIComponent(mailBody)}`;

    return (
        <form
            {...stylex.props(styles.form)}
            onSubmit={handleSubmit(async (values, event) => {
                const form = event?.target as HTMLFormElement;
                const altcha = new FormData(form).get("altcha");
                if (!backendUrl || typeof altcha !== "string" || !altcha) {
                    setStatus("verification");
                    return;
                }
                setStatus("sending");
                try {
                    const response = await fetch(`${backendUrl}/submit`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ ...values, altcha }),
                    });
                    if (!response.ok) throw new Error("Submission failed");
                    reset();
                    setStatus("sent");
                } catch {
                    setStatus("error");
                } finally {
                    setWidgetKey((key) => key + 1);
                }
            })}
            noValidate
        >
            <div {...stylex.props(styles.fields)}>
                <div {...stylex.props(styles.textFields)}>
                    <label {...stylex.props(styles.field)}>
                        <span>&gt; your name</span>
                        <input
                            {...stylex.props(styles.input)}
                            {...register("name")}
                            autoComplete="name"
                            placeholder="your name"
                            aria-invalid={!!errors.name}
                            aria-describedby={
                                errors.name ? "name-error" : undefined
                            }
                        />
                        {errors.name && (
                            <small
                                {...stylex.props(styles.error)}
                                id="name-error"
                                role="alert"
                            >
                                {errors.name.message}
                            </small>
                        )}
                    </label>
                    <label {...stylex.props(styles.field)}>
                        <span>&gt; your companies name</span>
                        <input
                            {...stylex.props(styles.input)}
                            {...register("company")}
                            autoComplete="organization"
                            placeholder="company (optional)"
                        />
                    </label>
                    <label {...stylex.props(styles.field)}>
                        <span>&gt; how can I reach you?</span>
                        <input
                            {...stylex.props(styles.input)}
                            {...register("reach")}
                            placeholder="email, phone or other"
                            aria-invalid={!!errors.reach}
                            aria-describedby={
                                errors.reach ? "reach-error" : undefined
                            }
                        />
                        {errors.reach && (
                            <small
                                {...stylex.props(styles.error)}
                                id="reach-error"
                                role="alert"
                            >
                                {errors.reach.message}
                            </small>
                        )}
                    </label>
                    <label {...stylex.props(styles.field)}>
                        <span>&gt; let's talk about</span>
                        <input
                            {...stylex.props(styles.input)}
                            {...register("topic")}
                            placeholder="your project or idea"
                            aria-invalid={!!errors.topic}
                            aria-describedby={
                                errors.topic ? "topic-error" : undefined
                            }
                        />
                        {errors.topic && (
                            <small
                                {...stylex.props(styles.error)}
                                id="topic-error"
                                role="alert"
                            >
                                {errors.topic.message}
                            </small>
                        )}
                    </label>
                </div>
                <Controller
                    name="intent"
                    control={control}
                    render={({ field }) => (
                        <ContactIntentField
                            value={field.value}
                            onValueChange={field.onChange}
                        />
                    )}
                />
            </div>
            {__USE_ALTCHA__ &&
                backendUrl &&
                createElement("altcha-widget", {
                    key: widgetKey,
                    challenge: `${backendUrl}/challenge`,
                })}
            {__USE_ALTCHA__ ? (
                <button
                    disabled={status === "sending" || !backendUrl}
                    {...stylex.props(styles.submit, stylex.defaultMarker())}
                    type="submit"
                >
                    <MercuryButtonFill />
                    <span {...stylex.props(styles.submitText)}>
                        {status === "sending" ? "sending…" : "submit request"}
                    </span>
                </button>
            ) : (
                <a
                    {...stylex.props(styles.submit, stylex.defaultMarker())}
                    href={mailto}
                >
                    <MercuryButtonFill />
                    <span {...stylex.props(styles.submitText)}>Write mail</span>
                </a>
            )}
            <p {...stylex.props(styles.note)} role="status" aria-live="polite">
                {__USE_ALTCHA__ &&
                    !backendUrl &&
                    "Contact form is temporarily unavailable."}
                {status === "sent" && "Your request has been sent. Thank you!"}
                {status === "error" &&
                    "Your request could not be sent. Please try again."}
                {status === "verification" &&
                    "Please complete the verification before submitting."}
            </p>
            <p {...stylex.props(styles.note)}>
                <a href="/impressum#datenschutz">data protection</a>
            </p>
        </form>
    );
}
