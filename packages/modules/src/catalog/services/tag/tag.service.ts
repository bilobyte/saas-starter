import { Injectable, NotFoundException } from "@nestjs/common";
import { TagDto, CreateTagDto, UpdateTagDto } from "@starter/types";
import { TagRepository } from "../../repositories";
import { toTagDto } from "./mappers";

@Injectable()
export class TagService {
    constructor(private readonly repo: TagRepository) { }

    async list(): Promise<TagDto[]> {
        const rows = await this.repo.list();
        return rows.map(toTagDto);
    }

    async listSystemTags(): Promise<TagDto[]> {
        const rows = await this.repo.listSystemTags();
        return rows.map(toTagDto);
    }

    async getById(id: string): Promise<TagDto> {
        const row = await this.repo.getById(id);
        if (!row) throw new NotFoundException(`Tag ${id} not found`);
        return toTagDto(row);
    }

    async getByKey(key: string): Promise<TagDto> {
        const row = await this.repo.getByKey(key);
        if (!row) throw new NotFoundException(`Tag ${key} not found`);
        return toTagDto(row);
    }

    async create(input: CreateTagDto): Promise<TagDto> {
        const key = this.#generateKey(input.name);

        const row = await this.repo.create({
            name: input.name,
            key: key,
            is_system: false,
        });
        return toTagDto(row);
    }

    async update(id: string, input: UpdateTagDto): Promise<TagDto> {
        const updateData: any = {};
        if (input.name !== undefined) {
            updateData.name = input.name;
            updateData.key = this.#generateKey(input.name);
        }

        const row = await this.repo.update(id, updateData);
        return toTagDto(row);
    }

    async delete(id: string): Promise<void> {
        await this.repo.delete(id);
    }

    #generateKey(name: string): string {
        return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    }
}