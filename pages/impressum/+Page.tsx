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
    privacy: {
        maxWidth: "55rem",
        marginTop: "4rem",
        fontSize: "0.85rem",
        lineHeight: 1.65,
    },
    privacyHeading: { fontSize: "1.5rem", fontWeight: 300 },
    subsectionHeading: { fontSize: "1rem", marginTop: "2rem" },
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
                <section
                    {...stylex.props(styles.privacy)}
                    id="datenschutz"
                    lang="de"
                >
                    <h2 {...stylex.props(styles.privacyHeading)}>
                        Datenschutzerklärung
                    </h2>
                    <h3 {...stylex.props(styles.subsectionHeading)}>
                        Verantwortlicher
                    </h3>
                    <p>
                        Verantwortlich für die Verarbeitung personenbezogener
                        Daten auf dieser Website ist {name}, {street}, {city},{" "}
                        {country}. Kontakt:{" "}
                        <a href={`mailto:${email}`}>{email}</a>.
                    </p>
                    <h3 {...stylex.props(styles.subsectionHeading)}>
                        Hosting und Serverzugriffe
                    </h3>
                    <p>
                        Die Website wird über GitHub Pages bereitgestellt. Beim
                        Besuch protokolliert GitHub die IP-Adresse aus
                        Sicherheitsgründen. Dabei können weitere technische
                        Zugriffsdaten anfallen. Die Verarbeitung dient der
                        Bereitstellung und Sicherheit der Website und erfolgt
                        auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Das
                        berechtigte Interesse liegt im sicheren und
                        zuverlässigen Betrieb der Website. Weitere
                        Informationen, auch zur Speicherdauer, stehen in der{" "}
                        <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">
                            Datenschutzerklärung von GitHub
                        </a>
                        . GitHub ist ein Anbieter mit Sitz in den USA; eine
                        Verarbeitung dort ist möglich. Die für den konkreten
                        Einsatz geltende Grundlage für Drittlandübermittlungen
                        ist vor der Veröffentlichung zu prüfen.
                    </p>
                    <h3 {...stylex.props(styles.subsectionHeading)}>
                        Kontaktaufnahme
                    </h3>
                    <p>
                        Wenn Sie Kontakt aufnehmen, verarbeite ich Ihren Namen,
                        Ihre Kontaktdaten, gegebenenfalls Ihr Unternehmen, Ihr
                        Anliegen und die ausgewählte Art der Anfrage, um diese
                        zu bearbeiten und zu beantworten. Die Angabe des
                        Unternehmens ist freiwillig.
                        {__USE_ALTCHA__ &&
                            " Die übrigen Angaben sind für die Bearbeitung über das Formular erforderlich."}{" "}
                        Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit
                        Ihre Anfrage auf einen Vertrag oder vorvertragliche
                        Maßnahmen gerichtet ist, ansonsten Art. 6 Abs. 1 lit. f
                        DSGVO. Mein berechtigtes Interesse ist die Bearbeitung
                        eingehender Anfragen. Bei einer Kontaktaufnahme per
                        E-Mail gilt dies entsprechend für die übermittelten
                        Daten.
                    </p>
                    <p>
                        {__USE_ALTCHA__ &&
                            "Die Anfrage wird über den vorgesehenen Dienst bei Scaleway SAS, Frankreich, per E-Mail übermittelt. "}
                        Mein Postfach wird von Infomaniak Network SA, Schweiz,
                        bereitgestellt. Für die Schweiz besteht ein
                        Angemessenheitsbeschluss der Europäischen Kommission.
                        Die Anfrage wird für ihre Bearbeitung und gegebenenfalls
                        für die anschließende Vertragsdurchführung aufbewahrt;
                        gesetzliche Aufbewahrungspflichten bleiben unberührt.
                        Die konkreten Löschfristen und Einstellungen der
                        beteiligten Dienste müssen vor Inbetriebnahme festgelegt
                        werden.
                    </p>
                    {__USE_ALTCHA__ && (
                        <>
                            <h3 {...stylex.props(styles.subsectionHeading)}>
                                Schutz vor automatisierten Anfragen
                            </h3>
                            <p>
                                Das Kontaktformular verwendet die selbst
                                betriebene Software ALTCHA. Ihr Browser löst
                                eine Rechenaufgabe und ruft dafür eine Aufgabe
                                vom Kontaktserver ab. Dabei werden technisch
                                notwendige Verbindungsdaten, insbesondere die
                                IP-Adresse, an den Server übermittelt. Dies
                                dient dem Schutz vor automatisiertem Missbrauch
                                und erfolgt auf Grundlage von Art. 6 Abs. 1 lit.
                                f DSGVO; mein berechtigtes Interesse ist der
                                sichere Betrieb des Kontaktformulars. Die
                                Aufgabe ist fünf Minuten gültig. Eine
                                Übermittlung an einen externen CAPTCHA-Dienst
                                erfolgt durch diese Einbindung nicht.
                            </p>
                        </>
                    )}
                    <h3 {...stylex.props(styles.subsectionHeading)}>
                        Ihre Rechte
                    </h3>
                    <p>
                        Sie haben nach Maßgabe der DSGVO das Recht auf Auskunft,
                        Berichtigung, Löschung, Einschränkung der Verarbeitung
                        und Datenübertragbarkeit. Sie können einer Verarbeitung
                        auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO aus
                        Gründen, die sich aus Ihrer besonderen Situation
                        ergeben, widersprechen. Eine erteilte Einwilligung
                        können Sie jederzeit für die Zukunft widerrufen. Zudem
                        haben Sie das Recht, sich bei einer
                        Datenschutzaufsichtsbehörde zu beschweren.
                    </p>
                </section>
                <a {...stylex.props(styles.back)} href="/" data-vike="false">
                    back to portfolio
                </a>
            </div>
        </main>
    );
}
