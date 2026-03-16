import { useQuery } from "@tanstack/react-query";
import { getLocation, listLocations } from "../api/location";
import { LOCATION_KEYS } from "./keys";
import { AdminLocation } from "@starter/types";

export function useLocations() {
    return useQuery({
        queryKey: LOCATION_KEYS.list(),
        queryFn: async (): Promise<AdminLocation[]> => {
            const { error, data } = await listLocations();
            if (error) throw new Error(error.message);
            return data.locations;
        },
    });
}

export function useLocation(id: string) {
    return useQuery({
        queryKey: LOCATION_KEYS.detail(id),
        queryFn: async (): Promise<AdminLocation> => {
            const { error, data } = await getLocation(id);
            if (error) throw new Error(error.message);
            return data.location;
        },
        enabled: !!id,
    });
}
