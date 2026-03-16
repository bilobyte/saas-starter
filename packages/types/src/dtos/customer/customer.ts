export interface CustomerSummaryDto {
    customer_id?: string | null;
    customer_name: string;
    customer_phone: string;
    total_orders: number;
    total_spent: number;
    last_order_at: string;
}
