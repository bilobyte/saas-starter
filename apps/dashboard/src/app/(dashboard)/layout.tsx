import { ProfileDialogProvider } from "@/modules/user-profile/context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <ProfileDialogProvider>
            {children}
        </ProfileDialogProvider>
    );
}
