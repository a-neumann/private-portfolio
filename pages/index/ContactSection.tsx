import * as stylex from "@stylexjs/stylex";
import MercuryButton from "../../components/MercuryButton";
import ContactForm from "./ContactForm";
import SectionNav from "./SectionNav";
import { sectionStyles } from "./sectionStyles";
import { breakpoints } from "../breakpoints.stylex";

const styles = stylex.create({
    social: {
        marginTop: {
            default: "clamp(4rem, 9vh, 7rem)",
            [breakpoints.mobile]: "4rem",
        },
    },
    socialButton: {
        display: "flex",
        flexDirection: "row",
        gap: "1rem",
    },
});

export default function ContactSection() {
    return (
        <section
            {...stylex.props(
                sectionStyles.contentSection,
                sectionStyles.screenOnly,
            )}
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
                    <div {...stylex.props(styles.socialButton)}>
                        <MercuryButton
                            as="a"
                            href="https://www.linkedin.com/in/andreas-neumann-352388219/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            LinkedIn{" "}
                            <span
                                {...stylex.props(sectionStyles.visuallyHidden)}
                            >
                                (opens in a new tab)
                            </span>
                        </MercuryButton>
                        <MercuryButton
                            as="a"
                            href="https://github.com/a-neumann"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            GitHub{" "}
                            <span
                                {...stylex.props(sectionStyles.visuallyHidden)}
                            >
                                (opens in a new tab)
                            </span>
                        </MercuryButton>
                    </div>
                </div>
                <SectionNav active="contact" />
            </div>
        </section>
    );
}
