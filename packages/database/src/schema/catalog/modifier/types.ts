import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import {
    modifierDefinitionsTable,
    modifierOptionDefinitionsTable,
} from "./modifier-definition";
import { modifiersTable, modifierOptionsTable } from "./modifier";
import { modifierOptionView, modifierView } from "./modifier-views";

export type ModifierDefinitionSelect = InferSelectModel<typeof modifierDefinitionsTable>;
export type ModifierDefinitionRow = ModifierDefinitionSelect;
export type ModifierDefinitionInsert = InferInsertModel<typeof modifierDefinitionsTable>;
export type ModifierDefinitionUpdate = Partial<ModifierDefinitionInsert>;

export type ModifierOptionDefinitionSelect = InferSelectModel<typeof modifierOptionDefinitionsTable>;
export type ModifierOptionDefinitionRow = ModifierOptionDefinitionSelect;
export type ModifierOptionDefinitionInsert = InferInsertModel<typeof modifierOptionDefinitionsTable>;
export type ModifierOptionDefinitionUpdate = Partial<ModifierOptionDefinitionInsert>;

export type ModifierSelect = InferSelectModel<typeof modifiersTable>;
export type ModifierRow = ModifierSelect;
export type ModifierInsert = InferInsertModel<typeof modifiersTable>;
export type ModifierUpdate = Partial<ModifierInsert>;
export type ModifierViewRow = typeof modifierView.$inferSelect;

export type ModifierOptionSelect = InferSelectModel<typeof modifierOptionsTable>;
export type ModifierOptionRow = ModifierOptionSelect;
export type ModifierOptionInsert = InferInsertModel<typeof modifierOptionsTable>;
export type ModifierOptionUpdate = Partial<ModifierOptionInsert>;
export type ModifierOptionViewRow = typeof modifierOptionView.$inferSelect;
