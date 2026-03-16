import {
    ModifierDefinitionRow,
    ModifierOptionDefinitionRow,
    ModifierOptionViewRow,
    ModifierViewRow,
} from "@starter/database";

export type ModifierViewRowWithRelations = ModifierViewRow & {
    options: ModifierOptionViewRow[]
}

export type ModifierDefinitionRowWithRelations = ModifierDefinitionRow & {
    option_definitions: ModifierOptionDefinitionRow[]
}