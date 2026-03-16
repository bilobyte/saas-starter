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
import { LocationId, ProductService } from "@starter/modules";
import type {
    AdminProductGetParams,
    AdminProductListParams,
    AdminProductListResponse,
    AdminProductResponse,
    AdminProductVariantResponse,
    ProductCreateInput,
    ProductUpdateInput,
    ProductVariantCreateInput,
    ProductVariantUpdateInput,
} from "@starter/types";
import { AdminLocationGuard } from "../../auth/guards/admin-location.guard";
import { toAdminProductDto, toAdminProductVariantDto } from "../sellable-mappers";

@UseGuards(AdminLocationGuard)
@Controller("admin/catalog/products")
export class ProductController {
    constructor(private readonly productService: ProductService) { }

    @Get()
    async list(
        @LocationId() locationId: string,
        @Query() params: AdminProductListParams,
    ): Promise<AdminProductListResponse> {
        const result = await this.productService.list({
            ...params,
            location_id: locationId,
        });

        return {
            ...result,
            products: result.products.map(toAdminProductDto),
        };
    }

    @Get(":id")
    async getById(
        @LocationId() locationId: string,
        @Param("id") id: string,
        @Query() params: AdminProductGetParams,
    ): Promise<AdminProductResponse> {
        const product = await this.productService.getById(id, params);
        this.assertLocationAccess(product.location_id, locationId);

        return { product: toAdminProductDto(product) };
    }

    @Post()
    async create(
        @LocationId() locationId: string,
        @Body() body: ProductCreateInput,
    ): Promise<AdminProductResponse> {
        const product = await this.productService.create({
            ...body,
            location_id: locationId,
            managed_by: "location",
        });

        return { product: toAdminProductDto(product) };
    }

    @Post("from-definition")
    async createFromDefinition(
        @LocationId() locationId: string,
        @Body() body: { product_definition_id: string; status?: "draft" | "published" },
    ): Promise<AdminProductResponse> {
        const product = await this.productService.createFromDefinition({
            product_definition_id: body.product_definition_id,
            location_id: locationId,
            status: body.status,
        });

        return { product: toAdminProductDto(product) };
    }

    @Patch(":id")
    async update(
        @LocationId() locationId: string,
        @Param("id") id: string,
        @Body() body: ProductUpdateInput,
    ): Promise<AdminProductResponse> {
        const current = await this.productService.getById(id);
        this.assertLocationAccess(current.location_id, locationId);

        const product = await this.productService.update(id, body);
        return { product: toAdminProductDto(product) };
    }

    @Delete(":id")
    async delete(
        @LocationId() locationId: string,
        @Param("id") id: string,
    ): Promise<void> {
        const current = await this.productService.getById(id);
        this.assertLocationAccess(current.location_id, locationId);
        await this.productService.delete(id);
    }

    @Post(":id/variants")
    async createVariant(
        @LocationId() locationId: string,
        @Param("id") productId: string,
        @Body() body: ProductVariantCreateInput,
    ): Promise<AdminProductVariantResponse> {
        const product = await this.productService.getById(productId);
        this.assertLocationAccess(product.location_id, locationId);

        const variant = await this.productService.createVariant({
            ...body,
            product_id: productId,
            base_price: {
                ...body.base_price,
                managed_by: "location",
                location_id: locationId,
            },
        });

        return { variant: toAdminProductVariantDto(variant) };
    }

    @Patch(":id/variants/:variantId")
    async updateVariant(
        @LocationId() locationId: string,
        @Param("id") productId: string,
        @Param("variantId") variantId: string,
        @Body() body: ProductVariantUpdateInput,
    ): Promise<AdminProductVariantResponse> {
        const product = await this.productService.getById(productId);
        this.assertLocationAccess(product.location_id, locationId);

        const variant = await this.productService.updateVariant(productId, variantId, body);
        return { variant: toAdminProductVariantDto(variant) };
    }

    @Delete(":id/variants/:variantId")
    async deleteVariant(
        @LocationId() locationId: string,
        @Param("id") productId: string,
        @Param("variantId") variantId: string,
    ): Promise<void> {
        const product = await this.productService.getById(productId);
        this.assertLocationAccess(product.location_id, locationId);
        await this.productService.deleteVariant(variantId);
    }

    private assertLocationAccess(entityLocationId: string, requestLocationId: string) {
        if (entityLocationId !== requestLocationId) {
            throw new ForbiddenException("ACCESS_DENIED");
        }
    }
}
