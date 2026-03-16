import {
    AdminLocationAnalyticsSummary,
    AdminOrganizationAnalyticsSummary,
    AnalyticsSummaryDto,
} from "@starter/types";

export function toAdminLocationAnalyticsSummary(dto: AnalyticsSummaryDto): AdminLocationAnalyticsSummary {
    if (!dto.location_id) {
        throw new Error("Missing location_id on location analytics summary");
    }

    return {
        ...dto,
        scope: "location",
        location_id: dto.location_id,
    };
}

export function toAdminOrganizationAnalyticsSummary(dto: AnalyticsSummaryDto): AdminOrganizationAnalyticsSummary {
    return {
        ...dto,
        scope: "organization",
        active_locations: dto.active_locations ?? 0,
    };
}
