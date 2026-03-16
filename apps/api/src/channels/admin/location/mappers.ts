import { AdminLocation, LocationDto } from "@starter/types";

export function toAdminLocationDto(dto: LocationDto, addition_data: { can_manage: boolean }): AdminLocation {
    return {
        ...dto,
        ...addition_data
    }
}
