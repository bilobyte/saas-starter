"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { ProfileDialog } from "../components";

interface ProfileDialogContextValue {
    isOpen: boolean;
    openProfileDialog: () => void;
    closeProfileDialog: () => void;
}

const ProfileDialogContext = createContext<ProfileDialogContextValue | null>(null);

export function ProfileDialogProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    const openProfileDialog = useCallback(() => setIsOpen(true), []);
    const closeProfileDialog = useCallback(() => setIsOpen(false), []);

    return (
        <ProfileDialogContext.Provider value={{ isOpen, openProfileDialog, closeProfileDialog }}>
            {children}
            <ProfileDialog />
        </ProfileDialogContext.Provider>
    );
}

export function useProfileDialog() {
    const context = useContext(ProfileDialogContext);
    if (!context) {
        throw new Error("useProfileDialog must be used within ProfileDialogProvider");
    }
    return context;
}
