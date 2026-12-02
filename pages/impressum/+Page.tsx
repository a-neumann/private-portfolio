import * as stylex from "@stylexjs/stylex";
import { sectionStyles } from "../index/sectionStyles";

const encodedImprint = `
    QW5kcmVhcyB!~OZXVtYW5uCk.#ZyZWliZXJ1Z%?mxpY2hlciBB_:
    bndlbmR1bmd-!zZW50d2lja2!~xlcgpGbGllZ.#G5lcnN0cmHD%?
    n2UgMgo0ODE_:0OSBNw7xuc3-!RlcgpEZXV0c!~2NobGFuZApw.#
    b3J0Zm9saW9%?AYW5kcmVhc2_:5ldW1hbm4uY-!ml6!~
`;

function decodeImprint(payload: string) {
    const base64 = payload.replace(/[^A-Za-z0-9+/=]/g, "");
    const bytes = Uint8Array.from(atob(base64), (character) =>
        character.charCodeAt(0),
    );
    return new TextDecoder().decode(bytes).split("\n");
}

const [name, occupation, street, city, country, email] =
    decodeImprint(encodedImprint);

const styles = stylex.create({
    details: {
        fontStyle: "normal",
        fontSize: "0.85rem",
        lineHeight: 1.65,
    },
    identity: { margin: "0 0 1.5rem" },
    email: {
        display: "inline-block",
        marginTop: "1.5rem",
        overflowWrap: "anywhere",
        textUnderlineOffset: "0.25em",
    },
    back: {
        alignSelf: "flex-end",
        marginTop: "auto",
        paddingTop: "3rem",
        fontSize: "0.83rem",
        textUnderlineOffset: "0.25em",
    },
});

export default function Page() {
    return (
        <main
            {...stylex.props(sectionStyles.contentSection)}
            aria-labelledby="impressum-title"
        >
            <div {...stylex.props(sectionStyles.sectionInner)}>
                <h1
                    {...stylex.props(sectionStyles.sectionTitle)}
                    id="impressum-title"
                    lang="de"
                >
                    Impressum
                </h1>
                <address {...stylex.props(styles.details)}>
                    <p {...stylex.props(styles.identity)} lang="de">
                        {name}
                        <br />
                        {occupation}
                    </p>
                    <span lang="de">
                        {street}
                        <br />
                        {city}
                        <br />
                        {country}
                    </span>
                    <br />
                    <a {...stylex.props(styles.email)} href={`mailto:${email}`}>
                        {email}
                    </a>
                </address>
                <a {...stylex.props(styles.back)} href="/" data-vike="false">
                    back to portfolio
                </a>
            </div>
        </main>
    );
}
