"use client";

import { createContext, useContext, ReactNode, useCallback } from "react";
import { getAuthUser } from "../api/get-auth-user";
import { useQuery } from "@tanstack/react-query";
import { AuthUser } from "@supabase/supabase-js";

type AuthContextType = {
    authUser: AuthUser | null;
    isLoading: boolean;
    refetchUser: () => Promise<AuthUser | null>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
    children: ReactNode;
    initialUser: AuthUser | null;
};

export function AuthProvider({ children, initialUser }: AuthProviderProps) {
    const { data: authUser, isLoading, refetch } = useQuery({
        queryKey: ["authUser"],
        queryFn: async () => {
            const { data, error } = await getAuthUser();
            if (error) {
                console.log("Failed to get auth user:", error);
            }
            return data.user;
        },
        initialData: initialUser,
    });

    const refetchUser = useCallback(async () => {
        const result = await refetch();
        if (result.data) {
            return result.data;
        }
        throw new Error("Failed to refetch user");
    }, [refetch]);

    return (
        <AuthContext.Provider value={{ authUser: authUser ?? null, isLoading, refetchUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
