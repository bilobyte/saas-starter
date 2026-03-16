import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsPricingTaxesPage() {
    return (
        <SettingsPlaceholderPage
            title="Pricing and Taxes"
            description="Configure tax and pricing defaults for this location."
            notes={[
                "Location-level form should be moved here from org settings.",
                "Align naming with checkout settings domain.",
            ]}
            action={{ label: "Open current tax settings", href: "/settings/tax" }}
        />
    );
}
