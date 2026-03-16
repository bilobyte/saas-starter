import { SettingsPlaceholderPage } from "../_components/settings-placeholder-page";

export default function LocationSettingsNotificationsPage() {
    return (
        <SettingsPlaceholderPage
            title="Notifications"
            description="Configure staff and customer notification defaults."
            notes={[
                "Define event matrix (new order, delay, cancellation).",
                "Add channel toggles (in-app, email, push).",
            ]}
        />
    );
}
