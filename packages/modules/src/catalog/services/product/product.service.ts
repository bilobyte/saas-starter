import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { normalizePaginationParams } from "@/common/pagination";
import { type TxClient } from "@/database";
import {
    PaginatedResponse,
    ProductDto,
    ProductGetParams,
    ProductListParams,
    ProductVariantCreateInput,
    ProductVariantDto,
    ProductVariantUpdateInput,
    ProductCreateInput,
    ProductUpdateInput,
    CreateProductFromDefinitionInput,
} from "@starter/types";
import { PriceRepository } from "../../repositories/price.repo";
import { ProductRepository } from "../../repositories/product/product.repo";
import { toProductDto, toProductVariantDto } from "./product.mappers";
import { ModifierRepository, ProductDefinitionRepository } from "@/catalog/repositories";
import { CategoryService } from "../category";



@Injectable()
export class ProductService {
    constructor(
        private readonly repo: ProductRepository,
        private readonly productDefinitionRepo: ProductDefinitionRepository,
        private readonly modifierRepo: ModifierRepository,
        private readonly priceRepo: PriceRepository,
        private readonly categoryService: CategoryService,
    ) { }

    async list(
        params: ProductListParams,
    ): Promise<PaginatedResponse<{ products: ProductDto[] }>> {
        const { limit, offset } = normalizePaginationParams({
            limit: params.pagination?.limit,
            offset: params.pagination?.offset,
        });

        const normalizedParams: ProductListParams = {
            ...params,
            pagination: {
                limit,
                offset
            }
        };

        const [rows, total] = await Promise.all([
            this.repo.list(normalizedParams),
            this.repo.count(normalizedParams),
        ]);

        const products = rows.map(toProductDto);

        return {
            products,
            total,
            limit,
            offset,
        };
    }

    async getById(id: string, params: ProductGetParams = {}): Promise<ProductDto> {
        const row = await this.repo.getById(id, params);
        if (!row) {
            throw new NotFoundException(`Product ${id} not found`);
        }

        const product = toProductDto(row);
        if (!product) {
            throw new NotFoundException(`Product ${id} not found`);
        }

        return product;
    }

    async create(input: ProductCreateInput, tx?: TxClient): Promise<ProductDto> {
        return this.runInTx(tx, async (t) => {
            const { productRepo, productDefinitionRepo } = this.getWriteRepos(t);

            const category = await this.categoryService.getById(input.category_id);

            const productDefinition = await productDefinitionRepo.create({
                managed_by: "location",
                owner_location_id: input.location_id,
                title: input.title,
                description: input.description,
                image_url: input.image_url,
                category_definition_id: category.definition_id,
            });

            const product = await productRepo.create({
                product_definition_id: productDefinition.id,
                location_id: input.location_id,
                status: input.status ?? "draft",
                published_at: input.status === "published" ? new Date() : undefined,
            });

            const row = await productRepo.getById(product.id);
            if (!row) {
                throw new NotFoundException(`Product ${product.id} not found`);
            }

            return toProductDto(row);
        });
    }

    async createFromDefinition(
        input: CreateProductFromDefinitionInput,
        tx?: TxClient,
    ): Promise<ProductDto> {
        return this.runInTx(tx, async (t) => {
            const { productRepo, productDefinitionRepo, modifierRepo } = this.getWriteRepos(t);

            const productDefinition = await productDefinitionRepo.getById(input.product_definition_id, {
                include: ["variants", "modifiers"],
            });

            if (!productDefinition) {
                throw new NotFoundException(
                    `Product definition ${input.product_definition_id} not found`,
                );
            }

            const existingProducts = await productRepo.list({
                location_id: input.location_id,
                pagination: { limit: 500, offset: 0 },
            });

            const duplicate = existingProducts.find(
                (product) => product.product_definition_id === input.product_definition_id,
            );

            if (duplicate) {
                throw new ConflictException(
                    `Product definition ${input.product_definition_id} is already instantiated for location ${input.location_id}`,
                );
            }

            const categories = await this.categoryService.list({
                location_id: input.location_id,
            });
            const hasCategory = categories.some(
                (category) => category.definition_id === productDefinition.category_definition_id,
            );
            if (!hasCategory) {
                await this.categoryService.instantiateFromDefinition(
                    productDefinition.category_definition_id,
                    input.location_id,
                    t,
                );
            }

            const existingModifiers = await modifierRepo.list({
                filter: { location_id: input.location_id },
                pagination: { limit: 500, offset: 0 },
            });
            const modifierByDefinitionId = new Map(
                existingModifiers.map((modifier) => [modifier.modifier_definition_id, modifier]),
            );

            for (const modifierDefinition of productDefinition.modifier_definitions ?? []) {
                let modifier = modifierByDefinitionId.get(modifierDefinition.modifier_definition_id);

                if (!modifier) {
                    const createdModifier = await modifierRepo.create({
                        modifier_definition_id: modifierDefinition.modifier_definition_id,
                        location_id: input.location_id,
                        is_active: true,
                    });

                    await modifierRepo.createOptions(
                        (modifierDefinition.option_definitions ?? []).map((optionDefinition) => ({
                            modifier_id: createdModifier.id,
                            modifier_option_definition_id: optionDefinition.id,
                            is_active: true,
                            position: optionDefinition.position,
                            price_adjustment_override: optionDefinition.price_adjustment,
                        })),
                    );

                    const hydratedModifier = await modifierRepo.getById(createdModifier.id);
                    if (!hydratedModifier) {
                        throw new NotFoundException(
                            `Modifier ${createdModifier.id} not found after instantiation`,
                        );
                    }

                    modifier = hydratedModifier;
                    modifierByDefinitionId.set(modifierDefinition.modifier_definition_id, modifier);
                }
            }

            const product = await productRepo.create({
                product_definition_id: productDefinition.id,
                location_id: input.location_id,
                status: input.status ?? "draft",
                published_at: input.status === "published" ? new Date() : undefined,
            });

            await productRepo.createVariants(
                (productDefinition.variant_definitions ?? []).map((variantDefinition) => ({
                    product_id: product.id,
                    variant_definition_id: variantDefinition.id,
                    is_default: variantDefinition.is_default,
                    is_active: variantDefinition.is_active,
                    sku: null,
                    price_override_id: variantDefinition.price_id,
                })),
            );

            const row = await productRepo.getById(product.id, { include: ["*"] });
            if (!row) {
                throw new NotFoundException(`Product ${product.id} not found`);
            }

            return toProductDto(row);
        });
    }

    async update(id: string, input: ProductUpdateInput, tx?: TxClient): Promise<ProductDto> {
        return this.runInTx(tx, async (t) => {
            const { productRepo, productDefinitionRepo } = this.getWriteRepos(t);

            const current = await productRepo.getById(id);
            if (!current) {
                throw new NotFoundException(`Product ${id} not found`);
            }

            if (input.category_id) {
                const category = await this.categoryService.getById(input.category_id);
                await productDefinitionRepo.update(current.product_definition_id, {
                    category_definition_id: category.definition_id,
                });
            }

            await productRepo.update(id, { status: input.status });

            const row = await productRepo.getById(id, { include: ["*"] });
            if (!row) {
                throw new NotFoundException(`Product ${id} not found`);
            }

            const mapped = toProductDto(row);
            if (!mapped) {
                throw new NotFoundException(`Product ${id} not found`);
            }

            return mapped;
        });
    }

    async delete(id: string): Promise<void> {
        await this.repo.delete(id);
    }

    async listVariantsByProduct(productId: string): Promise<ProductVariantDto[]> {
        const rows = await this.repo.listVariantsByProduct(productId);
        return rows.map(toProductVariantDto);
    }

    async createVariant(
        input: ProductVariantCreateInput,
        tx?: TxClient,
    ): Promise<ProductVariantDto> {
        return this.runInTx(tx, async (t) => {
            const { productRepo, productDefinitionRepo, priceRepo } = this.getWriteRepos(t);

            const product = await productRepo.getById(input.product_id);
            if (!product) {
                throw new NotFoundException(`Product ${input.product_id} not found`);
            }

            if (input.is_default) {
                await productRepo.resetVariantsDefault(input.product_id);
                await productDefinitionRepo.resetVariantsDefault(product.product_definition_id);
            }

            const price = await priceRepo.create({
                amount: input.base_price.amount,
                managed_by: input.base_price.managed_by,
                location_id: input.base_price.location_id ?? product.product_location_id,
            });

            const [variantDefinition] = await productDefinitionRepo.createVariants([{
                product_definition_id: product.product_definition_id,
                title: input.title,
                is_default: input.is_default ?? false,
                is_active: input.is_active ?? true,
                price_id: price.id,
            }]);

            if (!variantDefinition) {
                throw new NotFoundException("Failed to create product variant definition");
            }

            const [variant] = await productRepo.createVariants([{
                product_id: input.product_id,
                variant_definition_id: variantDefinition.id,
                is_default: input.is_default ?? false,
                is_active: input.is_active ?? true,
                sku: input.sku ?? null,
                price_override_id: price.id,
            }]);

            if (!variant) {
                throw new NotFoundException("Failed to create product variant");
            }

            const row = await productRepo.getVariantById(variant.id);
            if (!row) {
                throw new NotFoundException(`Variant ${variant.id} not found`);
            }

            return toProductVariantDto(row)
        });
    }

    async updateVariant(
        productId: string,
        variantId: string,
        input: ProductVariantUpdateInput,
        tx?: TxClient,
    ): Promise<ProductVariantDto> {
        return this.runInTx(tx, async (t) => {
            const { productRepo } = this.getWriteRepos(t);

            const current = await productRepo.getVariantById(variantId);
            if (!current || current.variant_product_id !== productId) {
                throw new NotFoundException(`Variant ${variantId} not found`);
            }

            if (input.is_default) {
                await productRepo.resetVariantsDefault(productId);
            }

            await productRepo.updateVariant(variantId, {
                is_default: input.is_default,
                is_active: input.is_active,
                sku: input.sku,
                // todo: update price. But if this variant is managed by org, the price cannot be updated. it can only be override by creating a new price object and reference it
            });

            const row = await productRepo.getVariantById(variantId);
            if (!row) {
                throw new NotFoundException(`Variant ${variantId} not found`);
            }

            return toProductVariantDto(row)
        });
    }

    async deleteVariant(variantId: string): Promise<void> {
        const variant = await this.repo.getVariantById(variantId);
        if (!variant) {
            throw new NotFoundException(`Variant ${variantId} not found`);
        }

        if (variant.variant_is_default) {
            throw new Error("Cannot delete default variant");
        }

        await this.repo.deleteVariant(variantId);
    }

    private runInTx<T>(tx: TxClient | undefined, fn: (t: TxClient) => Promise<T>): Promise<T> {
        if (tx) return fn(tx);
        return this.repo.withTransaction(fn);
    }

    private getWriteRepos(tx?: TxClient) {
        if (!tx) {
            return {
                productRepo: this.repo,
                priceRepo: this.priceRepo,
                productDefinitionRepo: this.productDefinitionRepo,
                modifierRepo: this.modifierRepo,
            };
        }

        return {
            productRepo: this.repo.forTransaction(tx),
            priceRepo: this.priceRepo.forTransaction(tx),
            productDefinitionRepo: this.productDefinitionRepo.forTransaction(tx),
            modifierRepo: this.modifierRepo.forTransaction(tx),
        };
    }
}
