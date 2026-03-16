import { Controller, Get, NotFoundException, Param, Query } from "@nestjs/common";
import { Public } from "@/authn/decorators/public.decorator";
import { CategoryService, ModifierService, ProductService } from "@starter/modules";
import type {
    PublicCategoryGetParams,
    PublicCategoryListParams,
    PublicCategoryListResponse,
    PublicCategoryResponse,
    PublicModifierListParams,
    PublicModifierGetParams,
    PublicModifierListResponse,
    PublicModifierResponse,
    PublicProductGetParams,
    PublicProductListParams,
    PublicProductListResponse,
    PublicProductResponse,
} from "@starter/types";
import { toPublicCategory, toPublicModifier, toPublicProduct } from "./mappers";

@Public()
@Controller("catalog")
export class PublicCatalogController {
    constructor(
        private readonly productService: ProductService,
        private readonly categoryService: CategoryService,
        private readonly modifierService: ModifierService,
    ) { }

    @Get("categories")
    async listCategories(
        @Query() params: PublicCategoryListParams,
    ): Promise<PublicCategoryListResponse> {
        const categories = await this.categoryService.list({
            location_id: params.location_id,
            include: params.include,
            order: params.order,
        });

        return {
            categories: categories
                .filter((category) => category.visibility === "visible")
                .map(toPublicCategory),
        };
    }

    @Get("categories/:id")
    async getCategory(
        @Param("id") id: string,
        @Query() params: PublicCategoryGetParams,
    ): Promise<PublicCategoryResponse> {
        const category = await this.categoryService.getById(id, params);
        if (
            category.location_id !== params.location_id
            || category.visibility !== "visible"
        ) {
            throw new NotFoundException(`Category ${id} not found`);
        }
        return { category: toPublicCategory(category) };
    }

    @Get("products")
    async listProducts(
        @Query() params: PublicProductListParams,
    ): Promise<PublicProductListResponse> {
        const result = await this.productService.list({
            ...params,
            status: "published",
        });
        return {
            ...result,
            products: result.products.map(toPublicProduct),
        };
    }

    @Get("products/:id")
    async getProduct(
        @Param("id") id: string,
        @Query() params: PublicProductGetParams,
    ): Promise<PublicProductResponse> {
        const product = await this.productService.getById(id, params);
        if (
            product.location_id !== params.location_id
            || product.status !== "published"
        ) {
            throw new NotFoundException(`Product ${id} not found`);
        }
        return { product: toPublicProduct(product) };
    }

    @Get("modifiers")
    async listModifiers(
        @Query() params: PublicModifierListParams,
    ): Promise<PublicModifierListResponse> {
        const modifiers = await this.modifierService.list({
            ...params,
            filter: {
                ...params.filter,
                location_id: params.location_id,
            },
        });
        return {
            modifiers: modifiers
                .filter((modifier) => modifier.is_active)
                .map(toPublicModifier),
        };
    }

    @Get("modifiers/:id")
    async getModifier(
        @Param("id") id: string,
        @Query() params: PublicModifierGetParams,
    ): Promise<PublicModifierResponse> {
        const modifier = await this.modifierService.getById(id);
        if (
            modifier.location_id !== params.location_id
            || !modifier.is_active
        ) {
            throw new NotFoundException(`Modifier ${id} not found`);
        }
        return { modifier: toPublicModifier(modifier) };
    }
}
