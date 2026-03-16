// import { Injectable, NotFoundException } from "@nestjs/common";
// import {
//     BundleDto,
//     CreateBundleDto,
//     UpdateBundleDto,
//     BundleListParams,
//     BundleGetParams,
//     CreateBundleComponentDto,
// } from "@starter/types";
// // import { toBundleDto } from "./mappers";
// import { BundleRepository } from "../../repositories";

// @Injectable()
// export class BundleService {
//     constructor(private readonly repo: BundleRepository) { }

//     // ============================================================
//     // READ
//     // ============================================================

//     async list(params: BundleListParams): Promise<BundleDto[]> {
//         const rows = await this.repo.list(params);
//         return rows.map(toBundleDto);
//     }

//     async count(params: BundleListParams): Promise<number> {
//         return this.repo.count(params);
//     }

//     async getById(id: string, params?: BundleGetParams): Promise<BundleDto> {
//         const row = await this.repo.getById(id, params?.include);
//         if (!row) throw new NotFoundException("Bundle not found");
//         return toBundleDto(row);
//     }

//     // ============================================================
//     // CREATE
//     // ============================================================

//     async create(input: CreateBundleDto): Promise<BundleDto> {
//         const row = await this.repo.create({
//             location_id: input.scope === "location" ? input.location_id ?? null : null,
//             name: input.name,
//             description: input.description,
//             image_url: input.image_url,
//             price_mode: input.price_mode ?? "COMPUTED",
//             price_amount: input.price_mode === "FIXED" ? (input.price_amount ?? 0) : 0,
//             is_active: input.is_active ?? true,
//         });

//         if (input.components && input.components.length > 0) {
//             await this.syncComponents(row.id, input.components);
//         }

//         return this.getById(row.id, { include: ["components"] });
//     }

//     // ============================================================
//     // UPDATE
//     // ============================================================

//     async update(id: string, input: UpdateBundleDto): Promise<BundleDto> {
//         // Make sure bundle exists
//         await this.getById(id);

//         await this.repo.update(id, {
//             name: input.name,
//             description: input.description,
//             image_url: input.image_url,
//             price_mode: input.price_mode,
//             price_amount: input.price_mode === "FIXED" ? (input.price_amount ?? 0) : undefined,
//             is_active: input.is_active,
//         });

//         if (input.components !== undefined) {
//             await this.syncComponents(id, input.components);
//         }

//         return this.getById(id, { include: ["components"] });
//     }

//     // ============================================================
//     // DELETE
//     // ============================================================

//     async delete(id: string): Promise<void> {
//         return this.repo.delete(id);
//     }

//     // ============================================================
//     // PRIVATE HELPERS
//     // ============================================================

//     /**
//      * Replace-all strategy: delete existing components and re-create from input.
//      * This is simple and correct for the use case where the entire bundle
//      * structure is submitted together (same pattern as modifier options).
//      */
//     private async syncComponents(
//         bundleId: string,
//         components: (CreateBundleComponentDto | { id?: string; name?: string; min_quantity?: number; max_quantity?: number; position?: string; items?: { product_id: string; price_adjustment?: number; is_default?: boolean }[] })[]
//     ): Promise<void> {
//         // Delete all existing components (cascades to product links)
//         await this.repo.deleteComponentsByBundleId(bundleId);

//         for (let i = 0; i < components.length; i++) {
//             const comp = components[i];
//             const name = comp.name;
//             if (!name) continue; // Skip components without a name on upsert

//             const createdComponent = await this.repo.createComponent({
//                 bundle_id: bundleId,
//                 name,
//                 min_quantity: comp.min_quantity ?? 1,
//                 max_quantity: comp.max_quantity ?? 1,
//                 position: comp.position ?? String(i),
//             });

//             if (comp.items && comp.items.length > 0) {
//                 const itemsToInsert = comp.items.map(item => ({
//                     bundle_component_id: createdComponent.id,
//                     product_id: item.product_id,
//                     price_adjustment: item.price_adjustment ?? 0,
//                     is_default: item.is_default ?? false,
//                 }));

//                 // await this.repo.createComponentItems(itemsToInsert);
//             }
//         }
//     }
// }
export { }