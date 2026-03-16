import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
} from "@nestjs/common";
import { CategoryService, LocationId } from "@starter/modules";
import type {
    AdminCategoryGetParams,
    AdminCategoryListParams,
    AdminCategoryListResponse,
    AdminCategoryResponse,
    CategoryCreateInput,
    CategoryUpdateInput,
} from "@starter/types";
import { AdminLocationGuard } from "../../auth/guards/admin-location.guard";
import { toAdminCategoryDto } from "../sellable-mappers";

@UseGuards(AdminLocationGuard)
@Controller("admin/catalog/categories")
export class CategoryController {
    constructor(private readonly categoryService: CategoryService) { }

    @Get()
    async list(
        @LocationId() locationId: string,
        @Query() params: AdminCategoryListParams,
    ): Promise<AdminCategoryListResponse> {
        const categories = await this.categoryService.list({
            ...params,
            filter: params.filter,
            location_id: locationId,
        });

        return { categories: categories.map(toAdminCategoryDto) };
    }

    @Get(":id")
    async getById(
        @LocationId() locationId: string,
        @Param("id") id: string,
        @Query() params: AdminCategoryGetParams,
    ): Promise<AdminCategoryResponse> {
        const category = await this.categoryService.getById(id, params);
        this.assertLocationAccess(category.location_id, locationId);

        return { category: toAdminCategoryDto(category) };
    }

    @Post()
    async create(
        @LocationId() locationId: string,
        @Body() body: CategoryCreateInput,
    ): Promise<AdminCategoryResponse> {
        const category = await this.categoryService.create({
            ...body,
            location_id: locationId,
        });

        return { category: toAdminCategoryDto(category) };
    }

    @Patch(":id")
    async update(
        @LocationId() locationId: string,
        @Param("id") id: string,
        @Body() body: CategoryUpdateInput,
    ): Promise<AdminCategoryResponse> {
        const current = await this.categoryService.getById(id);
        this.assertLocationAccess(current.location_id, locationId);

        const category = await this.categoryService.update(id, body);
        return { category: toAdminCategoryDto(category) };
    }

    @Delete(":id")
    async delete(
        @LocationId() locationId: string,
        @Param("id") id: string,
    ): Promise<void> {
        const current = await this.categoryService.getById(id);
        this.assertLocationAccess(current.location_id, locationId);
        await this.categoryService.delete(id);
    }

    private assertLocationAccess(entityLocationId: string, requestLocationId: string) {
        if (entityLocationId !== requestLocationId) {
            throw new ForbiddenException("ACCESS_DENIED");
        }
    }
}
