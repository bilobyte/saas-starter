import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createLocation, updateLocation } from "../api/location";
import { LOCATION_KEYS } from "./keys";
import { LocationCreateInput, LocationUpdateInput } from "@starter/types";

export function useCreateLocation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: LocationCreateInput) => {
            const { error, data } = await createLocation(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: LOCATION_KEYS.list() });
        },
    });
}

export function useUpdateLocation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, input }: { id: string; input: LocationUpdateInput }) => {
            const { error, data } = await updateLocation(id, input);
            if (error) throw new Error(error.message);
            return data.location;
        },
        onSuccess: (location) => {
            queryClient.invalidateQueries({ queryKey: LOCATION_KEYS.list() });
            queryClient.invalidateQueries({ queryKey: LOCATION_KEYS.detail(location.id) });
        },
    });
}
