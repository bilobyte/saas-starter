import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "../api";
import { PROFILE_KEYS } from "./keys";
import type { AdminUserProfile } from "@starter/types";

export function useMyProfile() {
    return useQuery({
        queryKey: PROFILE_KEYS.me(),
        queryFn: async (): Promise<AdminUserProfile> => {
            const { error, data } = await getMyProfile();
            if (error) throw new Error(error.message);
            return data.profile;
        },
    });
}
