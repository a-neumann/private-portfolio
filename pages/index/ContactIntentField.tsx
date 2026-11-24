import * as stylex from "@stylexjs/stylex";
import { RadioGroup } from "radix-ui";
import { colors } from "./colors.stylex";

export type ContactIntent = "project" | "consultancy" | "job";

const options: { value: ContactIntent; label: string; ariaLabel: string }[] = [
    {
        value: "project",
        label: "freelance project",
        ariaLabel: "freelance project",
    },
    {
        value: "consultancy",
        label: "freelance consultancy",
        ariaLabel: "freelance consultancy",
    },
    {
        value: "job",
        label: "job offer (national or global)",
        ariaLabel: "job offer",
    },
];

const styles = stylex.create({
    intent: {
        margin: 0,
        paddingTop: "1rem",
        paddingRight: "1.25rem",
        paddingBottom: "1rem",
        paddingLeft: "1.25rem",
        alignSelf: "start",
        backgroundColor: colors.darkField,
        borderWidth: 0,
        color: colors.darkTextStrong,
        fontSize: "0.84rem",
        fontWeight: 500,
    },
    legend: { float: "left", width: "100%", marginBottom: "1rem" },
    options: { display: "grid", gap: "1.25rem", clear: "both" },
    option: {
        display: "flex",
        alignItems: "center",
        gap: "0.4rem",
        cursor: "pointer",
        minHeight: "1.5rem",
        transition: "color 180ms ease",
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
    },
    selected: { color: colors.accent },
    radio: {
        backgroundColor: "transparent",
        color: colors.darkTextStrong,
        borderWidth: 0,
        padding: 0,
        width: "2.3rem",
        textAlign: "left",
        flex: "none",
        outline: { default: "none", ":focus-visible": "none" },
        textDecoration: { default: "none", ":focus-visible": "underline" },
        textUnderlineOffset: "0.3em",
    },
});

export default function ContactIntentField({
    value,
    onValueChange,
}: {
    value: ContactIntent;
    onValueChange: (value: ContactIntent) => void;
}) {
    return (
        <fieldset {...stylex.props(styles.intent)}>
            <legend {...stylex.props(styles.legend)}>&gt; your intent</legend>
            <RadioGroup.Root
                {...stylex.props(styles.options)}
                value={value}
                onValueChange={(next) => {
                    if (
                        next === "project" ||
                        next === "consultancy" ||
                        next === "job"
                    ) {
                        onValueChange(next);
                    }
                }}
                aria-label="Your intent"
            >
                {options.map((option) => (
                    <label
                        {...stylex.props(
                            styles.option,
                            value === option.value && styles.selected,
                        )}
                        key={option.value}
                    >
                        <RadioGroup.Item
                            {...stylex.props(
                                styles.radio,
                                value === option.value && styles.selected,
                            )}
                            value={option.value}
                            aria-label={option.ariaLabel}
                        >
                            {value === option.value ? "[x]" : "[ ]"}
                        </RadioGroup.Item>
                        <span>{option.label}</span>
                    </label>
                ))}
            </RadioGroup.Root>
        </fieldset>
    );
}
