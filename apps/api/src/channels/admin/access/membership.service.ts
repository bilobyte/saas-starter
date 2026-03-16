
import { Injectable } from "@nestjs/common";
import { AdminLocationMembershipDto, CreateAdminLocationMembershipDto, DeleteAdminLocationMembershipDto } from "@starter/types";
import { AdminLocationMembershipRepo } from "./membership.repo";
import { toAdminLocationMembershipDto } from "./mappers";

@Injectable()
export class AdminLocationMembershipService {
    constructor(private readonly adminMembershipRepo: AdminLocationMembershipRepo) { }

    async create(input: CreateAdminLocationMembershipDto): Promise<AdminLocationMembershipDto> {
        const row = await this.adminMembershipRepo.create(input);
        return toAdminLocationMembershipDto(row)
    }

    async delete(input: DeleteAdminLocationMembershipDto): Promise<void> {
        await this.adminMembershipRepo.delete(input.location_id, input.user_id);
    }

    async findByLocationAndUser(locationId: string, userId: string): Promise<AdminLocationMembershipDto | null> {
        const row = await this.adminMembershipRepo.findByLocationAndUser(locationId, userId);
        return row ? toAdminLocationMembershipDto(row) : null;
    }

    async listByLocation(locationId: string): Promise<AdminLocationMembershipDto[]> {
        const rows = await this.adminMembershipRepo.listByLocation(locationId);
        return rows.map(toAdminLocationMembershipDto);
    }

    async listByUser(userId: string): Promise<AdminLocationMembershipDto[]> {
        const rows = await this.adminMembershipRepo.listByUser(userId);
        return rows.map(toAdminLocationMembershipDto);
    }

    async hasUserAccessToLocation(args: { userId: string; locationId: string; }): Promise<boolean> {
        return this.adminMembershipRepo.hasLocationMembership(args);
    }
}