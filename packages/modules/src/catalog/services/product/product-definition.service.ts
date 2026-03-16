import { Injectable, NotFoundException } from "@nestjs/common";
import { normalizePaginationParams } from "@/common/pagination";
import { type TxClient } from "@/database";
import {
    PaginatedResponse,
    ProductDefinitionCreateInput,
    ProductDefinitionDto,
    ProductDefinitionGetParams,
    ProductDefinitionListParams,
    ProductDefinitionUpdateInput,
    ProductVariantDefinitionCreateInput,
    ProductVariantDefinitionDto,
    ProductVariantDefinitionUpdateInput,
} from "@starter/types";
import { PriceRepository } from "../../repositories/price.repo";
import { ProductDefinitionRepository } from "../../repositories/product/product-definition.repo";
import { toProductDefinitionDto, toProductVariantDefinitionDto } from "./product-definition.mappers";

type WriteRepos = {
    productDefinitionRepo: ProductDefinitionRepository;
    priceRepo: PriceRepository;
};

@Injectable()
export class ProductDefinitionService {
    constructor(
        private readonly repo: ProductDefinitionRepository,
        private readonly priceRepo: PriceRepository,
    ) { }

    async list(
        params: ProductDefinitionListParams,
    ): Promise<PaginatedResponse<{ product_definitions: ProductDefinitionDto[] }>> {
        const { limit, offset } = normalizePaginationParams({
            limit: params.pagination?.limit,
            offset: params.pagination?.offset,
        });

        const normalizedParams: ProductDefinitionListParams = {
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

        return {
            product_definitions: rows.map(toProductDefinitionDto),
            total,
            limit,
            offset,
        };
    }

    async getById(
        id: string,
        params: ProductDefinitionGetParams = {},
    ): Promise<ProductDefinitionDto> {
        const row = await this.repo.getById(id, params);
        if (!row) {
            throw new NotFoundException(`Product definition ${id} not found`);
        }

        return toProductDefinitionDto(row);
    }

    async create(
        input: ProductDefinitionCreateInput,
        tx?: TxClient,
    ): Promise<ProductDefinitionDto> {
        return this.runInTx(tx, async (t) => {
            const { productDefinitionRepo } = this.getWriteRepos(t);

            const productDefinition = await productDefinitionRepo.create({
                managed_by: input.managed_by,
                owner_location_id: input.owner_location_id ?? null,
                category_definition_id: input.category_definition_id,
                identity: input.identity,
                title: input.title,
                description: input.description ?? null,
                image_url: input.image_url ?? null,
            });

            const row = await productDefinitionRepo.getById(productDefinition.id, {
                include: ["*"],
            });
            if (!row) {
                throw new NotFoundException(
                    `Product definition ${productDefinition.id} not found`,
                );
            }

            return toProductDefinitionDto(row);
        });
    }

    async update(
        id: string,
        input: ProductDefinitionUpdateInput,
        tx?: TxClient,
    ): Promise<ProductDefinitionDto> {
        return this.runInTx(tx, async (t) => {
            const { productDefinitionRepo } = this.getWriteRepos(t);

            const current = await productDefinitionRepo.getById(id);
            if (!current) {
                throw new NotFoundException(`Product definition ${id} not found`);
            }

            await productDefinitionRepo.update(id, {
                category_definition_id: input.category_definition_id,
                title: input.title,
                description: input.description,
                image_url: input.image_url,
            });

            const row = await productDefinitionRepo.getById(id, { include: ["*"] });
            if (!row) {
                throw new NotFoundException(`Product definition ${id} not found`);
            }

            return toProductDefinitionDto(row);
        });
    }

    async delete(id: string): Promise<void> {
        await this.repo.delete(id);
    }

    async listVariantsByProductDefinition(
        productDefinitionId: string,
    ): Promise<ProductVariantDefinitionDto[]> {
        const rows = await this.repo.listVariantsByProductDefinition(productDefinitionId);
        return rows.map(toProductVariantDefinitionDto);
    }

    async createVariant(
        input: ProductVariantDefinitionCreateInput,
        tx?: TxClient,
    ): Promise<ProductVariantDefinitionDto> {
        if (!input.product_definition_id) {
            throw new Error("product_definition_id is required to create a variant definition");
        }
        const productDefinitionId = input.product_definition_id;

        return this.runInTx(tx, async (t) => {
            const { productDefinitionRepo, priceRepo } = this.getWriteRepos(t);

            if (input.is_default) {
                await productDefinitionRepo.resetVariantsDefault(productDefinitionId);
            }

            const price = await priceRepo.create({
                managed_by: input.price.managed_by,
                location_id: input.price.location_id,
                amount: input.price.amount,
            });

            const [variantDefinition] = await productDefinitionRepo.createVariants([{
                product_definition_id: productDefinitionId,
                title: input.title,
                is_default: input.is_default ?? false,
                is_active: input.is_active ?? true,
                price_id: price.id,
            }]);

            if (!variantDefinition) {
                throw new NotFoundException("Failed to create product variant definition");
            }

            const row = await productDefinitionRepo.getVariantById(variantDefinition.id);
            if (!row) {
                throw new NotFoundException(
                    `Variant definition ${variantDefinition.id} not found`,
                );
            }

            return toProductVariantDefinitionDto(row);
        });
    }

    async updateVariant(
        productDefinitionId: string,
        variantDefinitionId: string,
        input: ProductVariantDefinitionUpdateInput,
        tx?: TxClient,
    ): Promise<ProductVariantDefinitionDto> {
        return this.runInTx(tx, async (t) => {
            const { productDefinitionRepo, priceRepo } = this.getWriteRepos(t);

            const current = await productDefinitionRepo.getVariantById(variantDefinitionId);
            if (!current || current.product_definition_id !== productDefinitionId) {
                throw new NotFoundException(
                    `Variant definition ${variantDefinitionId} not found`,
                );
            }

            if (input.is_default) {
                await productDefinitionRepo.resetVariantsDefault(productDefinitionId);
            }

            if (input.price_id) {
                throw new Error("Updating variant definition price by price_id is not supported here");
            }

            await productDefinitionRepo.updateVariant(variantDefinitionId, {
                title: input.title,
                is_default: input.is_default,
                is_active: input.is_active,
            });

            if (input.price?.amount != null) {
                await priceRepo.update(current.price.id, {
                    amount: input.price.amount,
                });
            }

            const row = await productDefinitionRepo.getVariantById(variantDefinitionId);
            if (!row) {
                throw new NotFoundException(
                    `Variant definition ${variantDefinitionId} not found`,
                );
            }

            if (input.price_id) {
                await priceRepo.getById(input.price_id);
            }

            return toProductVariantDefinitionDto(row);
        });
    }

    async deleteVariant(variantDefinitionId: string): Promise<void> {
        const variant = await this.repo.getVariantById(variantDefinitionId);
        if (!variant) {
            throw new NotFoundException(
                `Variant definition ${variantDefinitionId} not found`,
            );
        }

        if (variant.is_default) {
            throw new Error("Cannot delete default variant definition");
        }

        await this.repo.deleteVariant(variantDefinitionId);
    }

    async syncModifiers(
        productDefinitionId: string,
        modifierDefinitionIds: string[],
        tx?: TxClient,
    ): Promise<ProductDefinitionDto> {
        return this.runInTx(tx, async (t) => {
            const { productDefinitionRepo } = this.getWriteRepos(t);

            await productDefinitionRepo.deleteModifierLinksNotIn(
                productDefinitionId,
                modifierDefinitionIds,
            );

            if (modifierDefinitionIds.length > 0) {
                await productDefinitionRepo.upsertModifierLinks(
                    modifierDefinitionIds.map((modifierDefinitionId, index) => ({
                        product_definition_id: productDefinitionId,
                        modifier_definition_id: modifierDefinitionId,
                        position: String(index),
                    })),
                );
            }

            const row = await productDefinitionRepo.getById(productDefinitionId, {
                include: ["*"],
            });
            if (!row) {
                throw new NotFoundException(
                    `Product definition ${productDefinitionId} not found`,
                );
            }

            return toProductDefinitionDto(row);
        });
    }

    async syncTags(
        productDefinitionId: string,
        tagIds: string[],
        tx?: TxClient,
    ): Promise<ProductDefinitionDto> {
        return this.runInTx(tx, async (t) => {
            const { productDefinitionRepo } = this.getWriteRepos(t);

            await productDefinitionRepo.deleteTagLinksNotIn(productDefinitionId, tagIds);

            if (tagIds.length > 0) {
                await productDefinitionRepo.upsertTagLinks(
                    tagIds.map((tagId, index) => ({
                        product_definition_id: productDefinitionId,
                        tag_id: tagId,
                        position: String(index),
                    })),
                );
            }

            const row = await productDefinitionRepo.getById(productDefinitionId, {
                include: ["*"],
            });
            if (!row) {
                throw new NotFoundException(
                    `Product definition ${productDefinitionId} not found`,
                );
            }

            return toProductDefinitionDto(row);
        });
    }

    private runInTx<T>(tx: TxClient | undefined, fn: (t: TxClient) => Promise<T>): Promise<T> {
        if (tx) return fn(tx);
        return this.repo.withTransaction(fn);
    }

    private getWriteRepos(tx?: TxClient): WriteRepos {
        if (!tx) {
            return {
                productDefinitionRepo: this.repo,
                priceRepo: this.priceRepo,
            };
        }

        return {
            productDefinitionRepo: this.repo.forTransaction(tx),
            priceRepo: this.priceRepo.forTransaction(tx),
        };
    }
}
