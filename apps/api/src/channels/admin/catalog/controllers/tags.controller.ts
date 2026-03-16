import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
} from "@nestjs/common";
import {
    TagCreateInput,
    TagUpdateInput,
    AdminTagResponse,
    AdminTagListResponse,
} from "@starter/types";
import { TagService } from "@starter/modules";

@Controller("admin/catalog/tags")
export class TagsController {
    constructor(private readonly tagService: TagService) { }

    @Get()
    async list(): Promise<AdminTagListResponse> {
        const tags = await this.tagService.list();
        return { tags };
    }

    @Get(":id")
    async getTag(@Param("id") id: string): Promise<AdminTagResponse> {
        const tag = await this.tagService.getById(id);
        return { tag };
    }

    @Post()
    async createTag(@Body() body: TagCreateInput): Promise<AdminTagResponse> {
        const tag = await this.tagService.create(body);
        return { tag };
    }

    @Patch(":id")
    async updateTag(@Param("id") id: string, @Body() body: TagUpdateInput): Promise<AdminTagResponse> {
        const tag = await this.tagService.update(id, body);
        return { tag };
    }

    @Delete(":id")
    async deleteTag(@Param("id") id: string): Promise<void> {
        await this.tagService.delete(id);
    }
}
