import { type InferSelectModel, type InferInsertModel } from "drizzle-orm"
import { tagsTable } from "./tag"
import { bundleComponentProductDefinitionLinksTable, bundleComponentsTable, bundlesTable } from "./bundle"
import { priceAdjustmentsTable, pricesTable } from "./price"

export * from './product/types'
export * from './category/types'
export * from './modifier/types'

// ============================================================
// TAG
// ============================================================

export type TagSelect = InferSelectModel<typeof tagsTable>
export type TagRow = TagSelect
export type TagInsert = InferInsertModel<typeof tagsTable>
export type TagUpdate = Partial<TagInsert>

// ============================================================
// BUNDLE / COMBO
// ============================================================

export type BundleSelect = InferSelectModel<typeof bundlesTable>
export type BundleRow = BundleSelect
export type BundleInsert = InferInsertModel<typeof bundlesTable>
export type BundleUpdate = Partial<BundleInsert>

// ============================================================
// BUNDLE COMPONENT
// ============================================================

export type BundleComponentSelect = InferSelectModel<typeof bundleComponentsTable>
export type BundleComponentRow = BundleComponentSelect
export type BundleComponentInsert = InferInsertModel<typeof bundleComponentsTable>
export type BundleComponentUpdate = Partial<BundleComponentInsert>

// ============================================================
// BUNDLE COMPONENT <-> PRODUCT DEFINITION LINK
// ============================================================

export type BundleComponentProductLinkSelect = InferSelectModel<
    typeof bundleComponentProductDefinitionLinksTable
>
export type BundleComponentProductLinkRow = BundleComponentProductLinkSelect
export type BundleComponentProductLinkInsert = InferInsertModel<
    typeof bundleComponentProductDefinitionLinksTable
>

// ============================================================
// PRICE
// ============================================================

export type PriceSelect = InferSelectModel<typeof pricesTable>
export type PriceRow = PriceSelect
export type PriceInsert = InferInsertModel<typeof pricesTable>
export type PriceUpdate = Partial<PriceInsert>

export type PriceAdjustmentSelect = InferSelectModel<typeof priceAdjustmentsTable>
export type PriceAdjustmentRow = PriceAdjustmentSelect
export type PriceAdjustmentInsert = InferInsertModel<typeof priceAdjustmentsTable>
export type PriceAdjustmentUpdate = Partial<PriceAdjustmentInsert>
