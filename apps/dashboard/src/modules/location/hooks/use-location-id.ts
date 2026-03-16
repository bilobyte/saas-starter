"use client"

import { useParams } from "next/navigation";

type UseLocationIdOptions = {
    required?: boolean;
};

// Overloads
export function useLocationId(): string; // default strict
export function useLocationId(options?: { required?: false }): string | undefined;
export function useLocationId(options: { required: true }): string;

// Implementation
export function useLocationId(options: UseLocationIdOptions = { required: true }) {
    const params = useParams();
    const locationId = params.location_id as string | undefined;

    if (!locationId && options.required) {
        throw new Error("Missing location_id route param");
    }

    return locationId;
} 