import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsStaffPage() {
    return (
        <SettingsPlaceholderPage
            title="Staff"
            description="Manage location-level staff permissions and assignments."
            notes={[
                "Reuse membership service for assignment operations.",
                "Add role-based management actions.",
            ]}
            action={{ label: "Open organization staff", href: "/staff" }}
        />
    );
}
