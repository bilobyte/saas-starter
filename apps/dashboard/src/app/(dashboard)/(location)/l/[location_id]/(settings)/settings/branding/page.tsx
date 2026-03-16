import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsBrandingPage() {
    return (
        <SettingsPlaceholderPage
            title="Branding"
            description="Configure location-specific branding assets and copy."
            notes={[
                "Define logo and hero asset mapping.",
                "Support localized storefront copy.",
            ]}
        />
    );
}
