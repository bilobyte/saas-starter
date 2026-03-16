import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsHoursPage() {
    return (
        <SettingsPlaceholderPage
            title="Opening Hours"
            description="Configure operating and service hours for this location."
            notes={[
                "Add weekday schedule editor.",
                "Support pickup and delivery windows.",
            ]}
        />
    );
}
