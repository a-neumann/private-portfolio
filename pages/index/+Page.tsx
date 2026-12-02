import { useState } from "react";
import AbilitiesSection from "./AbilitiesSection";
import ContactSection from "./ContactSection";
import StartSection from "./StartSection";
import WorksSection from "./WorksSection";

export default function Page() {
    const [selectedTag, setSelectedTag] = useState<string>();

    return (
        <main>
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
