"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";
import { Asset, AssetDialogOptions } from "../types";
import { AssetDialog } from "../components";

interface AssetDialogState {
    isOpen: boolean;
    options: AssetDialogOptions;
}

interface AssetDialogContextValue {
    state: AssetDialogState;
    openAssetDialog: (options?: AssetDialogOptions) => Promise<Asset | null>;
    closeDialog: () => void;
    selectAsset: (asset: Asset | null) => void;
}

const AssetDialogContext = createContext<AssetDialogContextValue | null>(null);

export function AssetDialogProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<AssetDialogState>({
        isOpen: false,
        options: {},
    });

    // Store resolve function for the promise
    const resolveRef = useRef<((asset: Asset | null) => void) | null>(null);

    const openAssetDialog = useCallback((options: AssetDialogOptions = {}): Promise<Asset | null> => {
        return new Promise((resolve) => {
            resolveRef.current = resolve;
            setState({
                isOpen: true,
                options,
            });
        });
    }, []);

    const closeDialog = useCallback(() => {
        setState((prev) => ({ ...prev, isOpen: false }));
        // Resolve with null when closed without selection
        if (resolveRef.current) {
            resolveRef.current(null);
            resolveRef.current = null;
        }
    }, []);

    const selectAsset = useCallback((asset: Asset | null) => {
        setState((prev) => ({ ...prev, isOpen: false }));
        if (resolveRef.current) {
            resolveRef.current(asset);
            resolveRef.current = null;
        }
    }, []);

    return (
        <AssetDialogContext.Provider
            value={{
                state,
                openAssetDialog,
                closeDialog,
                selectAsset,
            }}
        >
            {children}
            <AssetDialog />
        </AssetDialogContext.Provider>
    );
}

export function useAssetDialog() {
    const context = useContext(AssetDialogContext);
    if (!context) {
        throw new Error("useAssetDialog must be used within AssetDialogProvider");
    }
    return context;
}
