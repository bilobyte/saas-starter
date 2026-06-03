import { DatabaseService } from "../../database";
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateOrganizationDto, OrganizationDto, UpdateOrganizationDto } from "@repo/types";
import { OrganizationRepository } from "../repositories";
import { toOrganizationDto } from "./organization.mappers";

@Injectable()
export class OrganizationService {
    constructor(private readonly database: DatabaseService) { }

    async upsert(input: CreateOrganizationDto): Promise<OrganizationDto> {
        return this.database.useUnscoped({ OrganizationRepository }, async ({ repos }) => {
            const row = await repos.OrganizationRepository.upsert(input);
            return toOrganizationDto(row);
        });
    }

    async getById(id: string): Promise<OrganizationDto> {
        return this.database.useUnscoped({ OrganizationRepository }, async ({ repos }) => {
            const row = await repos.OrganizationRepository.findById(id);
            if (!row) throw new NotFoundException("Organization not found");
            return toOrganizationDto(row);
        });
    }

    async update(id: string, input: UpdateOrganizationDto): Promise<OrganizationDto> {
        return this.database.useUnscoped({ OrganizationRepository }, async ({ repos }) => {
            const row = await repos.OrganizationRepository.update(id, input);
            return toOrganizationDto(row);
        });
    }
}
