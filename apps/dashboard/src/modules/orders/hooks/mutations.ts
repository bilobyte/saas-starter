import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
    AdminCheckoutSettings,
    AdminCheckoutSettingsUpdateInput,
    AdminOrder,
    AdminOrderStatusUpdateInput,
    AdminPaymentMarkReceivedInput,
    AdminPayment,
} from "@starter/types";
import {
    markPaymentReceived,
    updateCheckoutSettings,
    updateOrderStatus,
} from "../api";
import { ORDER_KEYS } from "./keys";

export function useUpdateOrderStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            input,
        }: {
            id: string;
            input: AdminOrderStatusUpdateInput;
        }): Promise<AdminOrder> => {
            const { data, error } = await updateOrderStatus(id, input);
            if (error) throw new Error(error.message);
            return data.order;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ORDER_KEYS.all });
            queryClient.invalidateQueries({ queryKey: ORDER_KEYS.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: ORDER_KEYS.history(variables.id) });
        },
    });
}

export function useMarkPaymentReceived() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            input,
        }: {
            id: string;
            input: AdminPaymentMarkReceivedInput;
        }): Promise<AdminPayment> => {
            const { data, error } = await markPaymentReceived(id, input);
            if (error) throw new Error(error.message);
            return data.payment;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ORDER_KEYS.all });
            queryClient.invalidateQueries({ queryKey: ORDER_KEYS.detail(variables.id) });
        },
    });
}

export function useUpdateCheckoutSettings() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            input,
            locationId,
        }: {
            input: AdminCheckoutSettingsUpdateInput;
            locationId: string;
        }): Promise<AdminCheckoutSettings> => {
            const { data, error } = await updateCheckoutSettings(input, locationId);
            if (error) throw new Error(error.message);
            return data.settings;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ORDER_KEYS.checkoutSettings(variables.locationId),
            });
        },
    });
}
