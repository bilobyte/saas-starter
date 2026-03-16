export type PaymentMethod = "cash";

export type PaymentStatus = "pending" | "received" | "failed" | "cancelled";

export interface PaymentDto {
    id: string;
    order_id: string;
    method: PaymentMethod;
    status: PaymentStatus;
    amount: number;
    currency_code: string;
    received_by_user_id?: string | null;
    received_at?: string | null;
    failure_reason?: string | null;
    created_at: string;
    updated_at: string;
}

export interface MarkPaymentReceivedDto {
    received_by_user_id: string;
    note?: string | null;
}

export interface MarkPaymentFailedDto {
    failure_reason: string;
}
