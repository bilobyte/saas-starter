import { AuthProvider } from "@/modules/auth/context/auth-context";
import { ReactNode } from "react";
import { getServerAuthUser } from "../api/get-server-auth-user";

type AuthProviderWrapperProps = {
    children: ReactNode;
};

export async function AuthProviderWrapper({ children }: AuthProviderWrapperProps) {
    const { data: { user } } = await getServerAuthUser();

    return (
        <AuthProvider initialUser={user ?? null}>
            {children}
        </AuthProvider>
    );
}
