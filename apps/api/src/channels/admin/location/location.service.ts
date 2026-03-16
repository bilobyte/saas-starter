import { Injectable } from "@nestjs/common";
import { isOwner } from "../auth/auth.utils";
import { AdminLocationMembershipService } from "../access/membership.service";
import { AdminLocation, LocationCreateInput, LocationUpdateInput } from "@starter/types";
import { RequestUser } from "@/authn/types/authn.types";
import { LocationService } from "@starter/modules"
import { toAdminLocationDto } from "./mappers";

@Injectable()
export class AdminLocationService {
    constructor(
        private readonly membershipService: AdminLocationMembershipService,
        private readonly locationService: LocationService,
    ) { }

    async list(user: RequestUser): Promise<AdminLocation[]> {
        const isUserOwner = isOwner(user);

        const [memberships, locations] = await Promise.all([
            isUserOwner ? Promise.resolve([]) : this.membershipService.listByUser(user.id),
            this.locationService.list()
        ])

        return locations.map((loc) => {
            return toAdminLocationDto(
                loc,
                {
                    can_manage: isUserOwner || memberships.some((m) => m.location_id === loc.id)
                }
            )
        })
    }

    async getById(id: string, user: RequestUser): Promise<AdminLocation> {
        const location = await this.locationService.getById(id);
        return toAdminLocationDto(location, { can_manage: await this.hasLocationAccess(location.id, user) });
    }

    async listAccessibleByUser(user: RequestUser): Promise<AdminLocation[]> {
        const locations = await this.list(user);
        return locations.filter((loc) => loc.can_manage);
    }

    async create(input: LocationCreateInput, user: RequestUser): Promise<AdminLocation> {
        const location = await this.locationService.create(input);

        return toAdminLocationDto(location, { can_manage: await this.hasLocationAccess(location.id, user) });
    }

    async update(id: string, input: LocationUpdateInput, user: RequestUser): Promise<AdminLocation> {
        const location = await this.locationService.update(id, input);
        return toAdminLocationDto(location, { can_manage: await this.hasLocationAccess(location.id, user) });
    }

    async hasLocationAccess(locationId: string, user: RequestUser) {
        if (isOwner(user)) return true;

        return this.membershipService.hasUserAccessToLocation({
            locationId,
            userId: user.id,
        });
    }

}
