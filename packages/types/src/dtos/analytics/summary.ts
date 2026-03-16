export interface AnalyticsSummaryDto {
    location_id?: string;
    orders_today: number;
    open_orders: number;
    delivered_today: number;
    revenue_today: number;
    average_order_value: number;
    cancellation_rate: number;
    active_locations?: number;
}
