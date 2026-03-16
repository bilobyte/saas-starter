import { Injectable, NotFoundException } from '@nestjs/common';
import { LocationRepo } from './location.repo';
import type { CreateLocationDto, LocationDto, UpdateLocationDto } from '@starter/types';
import { toLocationDto } from './mappers';

@Injectable()
export class LocationService {
    constructor(
        private readonly repo: LocationRepo
    ) { }

    async list(): Promise<LocationDto[]> {
        const rows = await this.repo.list();
        return rows.map(toLocationDto);
    }

    async getById(id: string): Promise<LocationDto> {
        const row = await this.repo.getById(id);
        if (!row) {
            throw new NotFoundException(`Location with id ${id} not found`);
        }
        return toLocationDto(row);
    }

    async create(input: CreateLocationDto): Promise<LocationDto> {
        const row = await this.repo.create({
            name: input.name,

            address_line1: input.address_line1,
            address_line2: input.address_line2,
            city: input.city,
            country: input.country,
            postal_code: input.postal_code,
            country_code: input.country_code,

            currency_code: input.currency_code,
            is_active: input.is_active,
            timezone: input.timezone
        });
        return toLocationDto(row);
    }

    async update(id: string, input: UpdateLocationDto): Promise<LocationDto> {
        const row = await this.repo.update(id, input);
        return toLocationDto(row);
    }

    async delete(id: string): Promise<void> {
        return this.repo.delete(id);
    }
}
