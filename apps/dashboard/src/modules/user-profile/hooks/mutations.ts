import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMyProfile } from "../api";
import { PROFILE_KEYS } from "./keys";
import type { AdminUserProfileUpdateInput } from "@starter/types";

export function useUpdateMyProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: AdminUserProfileUpdateInput) => {
            const { error, data } = await updateMyProfile(input);
            if (error) throw new Error(error.message);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: PROFILE_KEYS.all });
        },
    });
}
