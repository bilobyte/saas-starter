import type { LocationDto } from "@starter/types";
import { LocationRow } from "@starter/database";

export function toLocationDto(location: LocationRow): LocationDto {
    return {
        id: location.id,
        name: location.name,
        address_line1: location.address_line1,
        address_line2: location.address_line2,
        city: location.city,
        country: location.country,
        country_code: location.country_code,
        currency_code: location.currency_code,
        postal_code: location.postal_code,
        is_active: location.is_active,
        timezone: location.timezone,
        created_at: location.created_at.toISOString(),
        updated_at: location.updated_at?.toISOString() || location.created_at.toISOString(),
        deleted_at: location.deleted_at?.toISOString(),
    };
}