import * as stylex from "@stylexjs/stylex";
import { colors } from "./colors.stylex";
import ContactForm from "./ContactForm";
import SectionNav from "./SectionNav";
import { sectionStyles } from "./sectionStyles";

const styles = stylex.create({
    social: {
        marginTop: {
            default: "clamp(4rem, 9vh, 7rem)",
            "@media (max-width: 700px)": "4rem",
        },
    },
    socialLink: {
        display: "inline-block",
        marginTop: "2rem",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: { default: colors.darkBorder, ":hover": colors.accent },
        paddingTop: "0.9rem",
        paddingRight: "1.25rem",
        paddingBottom: "0.9rem",
        paddingLeft: "1.25rem",
        textDecoration: "none",
        fontSize: "0.83rem",
        fontWeight: 500,
        color: { default: colors.darkText, ":hover": colors.accent },
        transition: "border-color 180ms ease, color 180ms ease",
        transform: { default: "translateY(0)" },
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
    },
});

export default function ContactSection() {
    return (
        <section
            {...stylex.props(sectionStyles.contentSection)}
            id="contact"
            aria-labelledby="contact-title"
        >
            <div {...stylex.props(sectionStyles.sectionInner)}>
                <h2
                    {...stylex.props(sectionStyles.sectionTitle)}
                    id="contact-title"
                >
                    contact me
                </h2>
                <ContactForm />
                <div {...stylex.props(styles.social)}>
                    <h3 {...stylex.props(sectionStyles.sectionBar)}>
                        # find me on
                    </h3>
                    <a
                        {...stylex.props(styles.socialLink)}
                        href="https://www.linkedin.com/in/andreas-neumann-352388219/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        LinkedIn{" "}
                        <span {...stylex.props(sectionStyles.visuallyHidden)}>
                            (opens in a new tab)
                        </span>
                    </a>
                </div>
                <SectionNav active="contact" />
            </div>
        </section>
    );
}
