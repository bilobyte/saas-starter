import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsOrderHandlingPage() {
    return (
        <SettingsPlaceholderPage
            title="Order Handling"
            description="Configure acceptance and preparation policies."
            notes={[
                "Define auto-accept policy.",
                "Define prep-time defaults and constraints.",
            ]}
        />
    );
}
