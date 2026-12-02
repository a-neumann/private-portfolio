import * as stylex from "@stylexjs/stylex";
import MercuryButtonFill from "../../components/MercuryButtonFill";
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
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        marginTop: "2rem",
        backgroundColor: "transparent",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: {
            default: colors.borderSection,
            ":hover": "#b4c2c5",
            ":focus-visible": "#b4c2c5",
        },
        paddingTop: "1rem",
        paddingRight: "1.25rem",
        paddingBottom: "1rem",
        paddingLeft: "1.25rem",
        textDecoration: "none",
        fontSize: "0.84rem",
        fontWeight: 400,
        color: colors.textOnSection,
        transition: "border-color 180ms ease",
        "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0ms",
        },
    },
    socialLinkText: {
        position: "relative",
        zIndex: 1,
        color: colors.textOnSectionStrong,
        mixBlendMode: "difference",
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
                        find me on
                    </h3>
                    <a
                        {...stylex.props(
                            styles.socialLink,
                            stylex.defaultMarker(),
                        )}
                        href="https://www.linkedin.com/in/andreas-neumann-352388219/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <MercuryButtonFill />
                        <span {...stylex.props(styles.socialLinkText)}>
                            LinkedIn
                        </span>{" "}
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
