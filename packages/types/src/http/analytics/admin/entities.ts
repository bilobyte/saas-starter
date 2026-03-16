import { AnalyticsSummaryDto } from "../../../dtos/analytics";

export interface AdminLocationAnalyticsSummary extends AnalyticsSummaryDto {
    scope: "location";
    location_id: string;
}

export interface AdminOrganizationAnalyticsSummary extends AnalyticsSummaryDto {
    scope: "organization";
    active_locations: number;
}
