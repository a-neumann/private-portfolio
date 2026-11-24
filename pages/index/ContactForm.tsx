import { zodResolver } from "@hookform/resolvers/zod";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { colors } from "./colors.stylex";
import ContactIntentField from "./ContactIntentField";

const contactSchema = z.object({
    name: z.string().trim().min(2, "Please enter your name."),
    company: z.string(),
    reach: z.string().trim().min(3, "Please add a way to reach you."),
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
        backgroundColor: {
            default: colors.darkField,
            ":focus-within": colors.darkHover,
        },
        borderWidth: 0,
        color: colors.darkTextStrong,
        fontSize: "0.84rem",
        fontWeight: 500,
    },
    input: {
        minWidth: 0,
        width: "100%",
        backgroundColor: "transparent",
        color: colors.accent,
        borderWidth: 0,
        paddingTop: "0.15rem",
        paddingBottom: "0.15rem",
        outline: "none",
        "::placeholder": { color: colors.placeholder, opacity: 1 },
    },
    error: { color: colors.error, fontSize: "0.72rem" },
    submit: {
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        backgroundColor: "transparent",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.accent,
        color: {
            default: colors.accent,
            ":hover": colors.ink,
            ":focus-visible": colors.ink,
        },
        transition: "color 240ms ease",
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
        fontSize: "0.84rem",
        fontWeight: 500,
        paddingTop: "1rem",
        paddingRight: "1.25rem",
        paddingBottom: "1rem",
        paddingLeft: "1.25rem",
        marginTop: "2rem",
    },
    submitFill: {
        position: "absolute",
        zIndex: -1,
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: colors.accent,
        transform: {
            default: "scaleX(0)",
            [stylex.when.ancestor(":hover")]: "scaleX(1)",
            [stylex.when.ancestor(":focus-visible")]: "scaleX(1)",
        },
        transformOrigin: "center",
        transition: "transform 360ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
    },
    note: { color: colors.accent, fontSize: "0.8rem", lineHeight: 1.5 },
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
        defaultValues: { name: "", company: "", reach: "", intent: "project" },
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
                <span {...stylex.props(styles.submitFill)} aria-hidden="true" />
                <span>submit request</span>
            </button>
            {previewSubmitted && (
                <p {...stylex.props(styles.note)} role="status">
                    This is a preview form. Your request has not been sent yet.
                </p>
            )}
        </form>
    );
}
