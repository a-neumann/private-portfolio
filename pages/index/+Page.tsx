import { printPage } from "./printPage.stylex";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import AbilitiesSection from "./AbilitiesSection";
import ContactSection from "./ContactSection";
import StartSection from "./StartSection";
import WorksSection from "./WorksSection";
import "./print.css";

const styles = stylex.create({
    page: {
        "@media print": {
            fontFamily: "Arial, sans-serif",
            fontSize: "10pt",
            lineHeight: 1.35,
        },
    },
});

export default function Page() {
    const [selectedTag, setSelectedTag] = useState<string>();

    return (
        <main {...stylex.props(styles.page, printPage)}>
            <StartSection />
            <AbilitiesSection onSelectTag={setSelectedTag} />
            <WorksSection
                selectedTag={selectedTag}
                onSelectTag={setSelectedTag}
                onClearTag={() => setSelectedTag(undefined)}
            />
            <ContactSection />
        </main>
    );
}
