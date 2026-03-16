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
import { ProductDefinitionService } from "@starter/modules";
import {
    AdminProductDefinitionGetParams,
    AdminProductDefinitionListParams,
    AdminProductDefinitionListResponse,
    AdminProductDefinitionResponse,
    AdminProductVariantDefinitionResponse,
    ProductDefinitionCreateInput,
    ProductDefinitionSyncModifiersInput,
    ProductDefinitionSyncTagsInput,
    ProductDefinitionUpdateInput,
    ProductVariantDefinitionCreateInput,
    ProductVariantDefinitionUpdateInput,
} from "@starter/types";
import {
    toAdminProductDefinitionDto,
    toAdminProductVariantDefinitionDto,
} from "../definition-mappers";

@Controller("admin/catalog/product-definitions")
export class ProductDefinitionController {
    constructor(
        private readonly productDefinitionService: ProductDefinitionService,
    ) { }

    @Get()
    async list(
        @Query() params: AdminProductDefinitionListParams,
    ): Promise<AdminProductDefinitionListResponse> {
        const result = await this.productDefinitionService.list(params);

        return {
            ...result,
            product_definitions: result.product_definitions.map(toAdminProductDefinitionDto),
        };
    }

    @Get(":id")
    async getById(
        @Param("id") id: string,
        @Query() params: AdminProductDefinitionGetParams,
    ): Promise<AdminProductDefinitionResponse> {
        const product_definition = await this.productDefinitionService.getById(id, params);
        return { product_definition: toAdminProductDefinitionDto(product_definition) };
    }

    @Post()
    async create(
        @Body() body: ProductDefinitionCreateInput,
    ): Promise<AdminProductDefinitionResponse> {
        const product_definition = await this.productDefinitionService.create(body);
        return { product_definition: toAdminProductDefinitionDto(product_definition) };
    }

    @Patch(":id")
    async update(
        @Param("id") id: string,
        @Body() body: ProductDefinitionUpdateInput,
    ): Promise<AdminProductDefinitionResponse> {
        const product_definition = await this.productDefinitionService.update(id, body);
        return { product_definition: toAdminProductDefinitionDto(product_definition) };
    }

    @Patch(":id/tags")
    async syncTags(
        @Param("id") id: string,
        @Body() body: ProductDefinitionSyncTagsInput,
    ): Promise<AdminProductDefinitionResponse> {
        const product_definition = await this.productDefinitionService.syncTags(id, body.tag_ids);
        return { product_definition: toAdminProductDefinitionDto(product_definition) };
    }

    @Patch(":id/modifiers")
    async syncModifiers(
        @Param("id") id: string,
        @Body() body: ProductDefinitionSyncModifiersInput,
    ): Promise<AdminProductDefinitionResponse> {
        const product_definition = await this.productDefinitionService.syncModifiers(
            id,
            body.modifier_definition_ids,
        );
        return { product_definition: toAdminProductDefinitionDto(product_definition) };
    }

    @Delete(":id")
    async delete(@Param("id") id: string): Promise<void> {
        await this.productDefinitionService.delete(id);
    }

    @Post(":id/variant-definitions")
    async createVariantDefinition(
        @Param("id") productDefinitionId: string,
        @Body() body: ProductVariantDefinitionCreateInput,
    ): Promise<AdminProductVariantDefinitionResponse> {
        const variant_definition = await this.productDefinitionService.createVariant({
            ...body,
            product_definition_id: productDefinitionId,
        });

        return {
            variant_definition: toAdminProductVariantDefinitionDto(variant_definition),
        };
    }

    @Patch(":id/variant-definitions/:variantDefinitionId")
    async updateVariantDefinition(
        @Param("id") productDefinitionId: string,
        @Param("variantDefinitionId") variantDefinitionId: string,
        @Body() body: ProductVariantDefinitionUpdateInput,
    ): Promise<AdminProductVariantDefinitionResponse> {
        const variant_definition = await this.productDefinitionService.updateVariant(
            productDefinitionId,
            variantDefinitionId,
            body,
        );

        return {
            variant_definition: toAdminProductVariantDefinitionDto(variant_definition),
        };
    }

    @Delete(":id/variant-definitions/:variantDefinitionId")
    async deleteVariantDefinition(
        @Param("variantDefinitionId") variantDefinitionId: string,
    ): Promise<void> {
        await this.productDefinitionService.deleteVariant(variantDefinitionId);
    }
}
