import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
} from "@nestjs/common";
import { CategoryDefinitionService } from "@starter/modules";
import {
    AdminCategoryDefinitionGetParams,
    AdminCategoryDefinitionListParams,
    AdminCategoryDefinitionListResponse,
    AdminCategoryDefinitionResponse,
    CategoryDefinitionCreateInput,
    CategoryDefinitionUpdateInput,
} from "@starter/types";
import { toAdminCategoryDefinitionDto } from "../definition-mappers";

@Controller("admin/catalog/category-definitions")
export class CategoryDefinitionController {
    constructor(
        private readonly categoryDefinitionService: CategoryDefinitionService,
    ) { }

    @Get()
    async list(
        @Query() params: AdminCategoryDefinitionListParams,
    ): Promise<AdminCategoryDefinitionListResponse> {
        const result = await this.categoryDefinitionService.list(params);

        return {
            ...result,
            category_definitions: result.category_definitions.map(toAdminCategoryDefinitionDto),
        };
    }

    @Get(":id")
    async getById(
        @Param("id") id: string,
        @Query() params: AdminCategoryDefinitionGetParams,
    ): Promise<AdminCategoryDefinitionResponse> {
        const category_definition = await this.categoryDefinitionService.getById(id, params);
        return { category_definition: toAdminCategoryDefinitionDto(category_definition) };
    }

    @Post()
    async create(
        @Body() body: CategoryDefinitionCreateInput,
    ): Promise<AdminCategoryDefinitionResponse> {
        const category_definition = await this.categoryDefinitionService.create(body);
        return { category_definition: toAdminCategoryDefinitionDto(category_definition) };
    }

    @Patch(":id")
    async update(
        @Param("id") id: string,
        @Body() body: CategoryDefinitionUpdateInput,
    ): Promise<AdminCategoryDefinitionResponse> {
        const category_definition = await this.categoryDefinitionService.update(id, body);
        return { category_definition: toAdminCategoryDefinitionDto(category_definition) };
    }

    @Delete(":id")
    async delete(@Param("id") id: string): Promise<void> {
        await this.categoryDefinitionService.delete(id);
    }
}
