import { useState } from "react";
import AbilitiesSection from "./AbilitiesSection";
import ContactSection from "./ContactSection";
import StartSection from "./StartSection";
import type { WorkTag } from "./WorkCard";
import WorksSection from "./WorksSection";

export default function Page() {
    const [selectedTag, setSelectedTag] = useState<WorkTag>();

    return (
        <main>
            <StartSection />
            <AbilitiesSection onSelectTag={setSelectedTag} />
            <WorksSection
                selectedTag={selectedTag}
                onClearTag={() => setSelectedTag(undefined)}
            />
            <ContactSection />
        </main>
    );
}
