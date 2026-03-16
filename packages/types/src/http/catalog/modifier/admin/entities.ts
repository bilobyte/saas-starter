import type { ModifierDto, ModifierOptionDto } from "@/dtos/catalog/modifier/modifier";

export interface AdminModifier extends Omit<ModifierDto, "options"> {
    options?: AdminModifierOption[];
}

export interface AdminModifierOption extends ModifierOptionDto { }
