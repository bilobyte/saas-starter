import { Injectable, NotFoundException } from "@nestjs/common";
import { PriceRepository } from "../../repositories";
import { CreatePriceDto, UpdatePriceDto } from "@starter/types";
import { toPriceDto } from "./mappers";

@Injectable()
export class PriceService {
    constructor(private readonly repo: PriceRepository) { }

    async getById(id: string) {
        const price = await this.repo.getById(id);
        if (!price) {
            throw new NotFoundException(`Price ${id} not found`);
        }
        return toPriceDto(price);
    }

    async create(input: CreatePriceDto) {
        const price = await this.repo.create({
            managed_by: input.managed_by,
            location_id: input.location_id,
            amount: input.amount,
        });
        return toPriceDto(price);
    }

    async update(id: string, input: UpdatePriceDto) {
        const price = await this.repo.update(id, {
            amount: input.amount,

        });
        return toPriceDto(price);
    }
}
