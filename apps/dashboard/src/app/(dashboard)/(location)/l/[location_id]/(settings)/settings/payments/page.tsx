import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsPaymentsPage() {
    return (
        <SettingsPlaceholderPage
            title="Payments"
            description="Configure location payment behavior."
            notes={[
                "MVP supports manual/cash confirmation.",
                "Gateway settings are post-MVP.",
            ]}
        />
    );
}
