import { InferInsertModel, InferSelectModel } from "drizzle-orm"
import { categoryDefinitionsTable } from "./category-definition"
import { categoriesTable } from "./category"
import { categoryView } from "./category-views"

export type CategoryDefinitionSelect = InferSelectModel<typeof categoryDefinitionsTable>
export type CategoryDefinitionRow = CategoryDefinitionSelect
export type CategoryDefinitionInsert = InferInsertModel<typeof categoryDefinitionsTable>
export type CategoryDefinitionUpdate = Partial<CategoryDefinitionInsert>

export type CategorySelect = InferSelectModel<typeof categoriesTable>
export type CategoryRow = CategorySelect
export type CategoryInsert = InferInsertModel<typeof categoriesTable>
export type CategoryUpdate = Partial<CategoryInsert>
export type CategoryViewRow = typeof categoryView.$inferSelect