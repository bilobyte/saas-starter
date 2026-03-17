import { ProfileDialogProvider } from "@/modules/user-profile/context";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <ProfileDialogProvider>
            {children}
        </ProfileDialogProvider>
    );
}
