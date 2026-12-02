import { zodResolver } from "@hookform/resolvers/zod";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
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
    const [previewSubmitted, setPreviewSubmitted] = useState(false);
    const {
        register,
        control,
        handleSubmit,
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
    return (
        <form
            {...stylex.props(styles.form)}
            onSubmit={handleSubmit(() => setPreviewSubmitted(true))}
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
            <button
                {...stylex.props(styles.submit, stylex.defaultMarker())}
                type="submit"
            >
                <MercuryButtonFill />
                <span {...stylex.props(styles.submitText)}>submit request</span>
            </button>
            {previewSubmitted && (
                <p {...stylex.props(styles.note)} role="status">
                    This is a preview form. Your request has not been sent yet.
                </p>
            )}
        </form>
    );
}
