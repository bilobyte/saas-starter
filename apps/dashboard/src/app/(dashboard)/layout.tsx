import { AssetDialogProvider } from "@/modules/assets";
import { ProfileDialogProvider } from "@/modules/user-profile/context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <AssetDialogProvider>
            <ProfileDialogProvider>
                {children}
            </ProfileDialogProvider>
        </AssetDialogProvider>
    );
}