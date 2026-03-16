import { InferInsertModel, InferSelectModel } from "drizzle-orm"
import { productsTable, variantsTable, } from "./product"
import { productDefinitionModifierLinksTable, productDefinitionTagLinksTable } from "./product-definition-links"
import { productDefinitionPriceAdjustmentLinksTable, variantDefinitionPriceAdjustmentLinksTable } from "../price"
import { productModifierView, productTagView, productView, variantView } from "./product-views"
import { productDefinitionModifierView, productDefinitionTagView } from "./product-definition-link-views"
import { productDefinitionsTable, variantDefinitionsTable } from "./product-definition"

// ============================================================
// PRODUCT DEFINITION
// ============================================================

export type ProductDefinitionSelect = InferSelectModel<typeof productDefinitionsTable>
export type ProductDefinitionRow = ProductDefinitionSelect
export type ProductDefinitionInsert = InferInsertModel<typeof productDefinitionsTable>
export type ProductDefinitionUpdate = Partial<ProductDefinitionInsert>

// ============================================================
// PRODUCT
// ============================================================

export type ProductSelect = InferSelectModel<typeof productsTable>
export type ProductRow = ProductSelect
export type ProductInsert = InferInsertModel<typeof productsTable>
export type ProductUpdate = Partial<ProductInsert>

export type ProductViewRow = typeof productView.$inferSelect
export type ProductTagViewRow = typeof productTagView.$inferSelect
export type ProductModifierViewRow = typeof productModifierView.$inferSelect

// ============================================================
// VARIANT DEFINITION
// ============================================================

export type ProductVariantDefinitionSelect = InferSelectModel<typeof variantDefinitionsTable>
export type ProductVariantDefinitionRow = ProductVariantDefinitionSelect
export type ProductVariantDefinitionInsert = InferInsertModel<typeof variantDefinitionsTable>
export type ProductVariantDefinitionUpdate = Partial<ProductVariantDefinitionInsert>

// ============================================================
// VARIANT
// ============================================================

export type ProductVariantSelect = InferSelectModel<typeof variantsTable>
export type ProductVariantRow = ProductVariantSelect
export type ProductVariantInsert = InferInsertModel<typeof variantsTable>
export type ProductVariantUpdate = Partial<ProductVariantInsert>

export type ProductVariantViewRow = typeof variantView.$inferSelect

// ============================================================
// PRODUCT DEFINITION PRICE ADJUSTMENT LINK
// ============================================================

export type ProductDefinitionPriceAdjustmentLinkSelect = InferSelectModel<typeof productDefinitionPriceAdjustmentLinksTable>
export type ProductDefinitionPriceAdjustmentLinkRow = ProductDefinitionPriceAdjustmentLinkSelect
export type ProductDefinitionPriceAdjustmentLinkInsert = InferInsertModel<typeof productDefinitionPriceAdjustmentLinksTable>
export type ProductDefinitionPriceAdjustmentLinkUpdate = Partial<ProductDefinitionPriceAdjustmentLinkInsert>

export type ProductVariantDefinitionPriceAdjustmentLinkSelect = InferSelectModel<typeof variantDefinitionPriceAdjustmentLinksTable>
export type ProductVariantDefinitionPriceAdjustmentLinkRow = ProductVariantDefinitionPriceAdjustmentLinkSelect
export type ProductVariantDefinitionPriceAdjustmentLinkInsert = InferInsertModel<typeof variantDefinitionPriceAdjustmentLinksTable>
export type ProductVariantDefinitionPriceAdjustmentLinkUpdate = Partial<ProductVariantDefinitionPriceAdjustmentLinkInsert>

// ============================================================
// TAG <-> PRODUCT DEFINITION LINK
// ============================================================

export type ProductDefinitionTagLinkSelect = InferSelectModel<typeof productDefinitionTagLinksTable>
export type ProductDefinitionTagLinkRow = ProductDefinitionTagLinkSelect
export type ProductDefinitionTagLinkInsert = InferInsertModel<typeof productDefinitionTagLinksTable>

/** The tag attached to a product via link table */
export type ProductDefinitionTagViewRow = typeof productDefinitionTagView.$inferSelect

// ============================================================
// MODIFIER <-> PRODUCT DEFINITION LINK
// ============================================================

export type ProductDefinitionModifierLinkSelect = InferSelectModel<typeof productDefinitionModifierLinksTable>
export type ProductDefinitionModifierLinkRow = ProductDefinitionModifierLinkSelect
export type ProductDefinitionModifierLinkInsert = InferInsertModel<typeof productDefinitionModifierLinksTable>

/** The modifier attached to a product via a link table */
export type ProductDefinitionModifierViewRow = typeof productDefinitionModifierView.$inferSelect
