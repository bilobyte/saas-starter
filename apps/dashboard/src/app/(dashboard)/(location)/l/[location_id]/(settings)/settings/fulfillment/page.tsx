import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsFulfillmentPage() {
    return (
        <SettingsPlaceholderPage
            title="Fulfillment"
            description="Configure pickup and delivery fulfillment rules."
            notes={[
                "Define service radius and channel availability.",
                "Link to delivery/manual flow settings.",
            ]}
        />
    );
}
