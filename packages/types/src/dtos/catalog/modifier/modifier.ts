import { ManagedBy, PositionType } from "../../common";

export interface ModifierDto {
    id: string;
    modifier_definition_id: string;
    location_id: string;
    managed_by: ManagedBy;

    name: string;

    min_select: number;
    max_select: number | null;
    is_required: boolean;

    is_active: boolean;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    product_count: number;
    options: ModifierOptionDto[];
}

export interface CreateModifierDto {
    name: string;
    min_select?: number;
    max_select?: number | null;
    location_id: string;
    is_active?: boolean;
    is_required: boolean;
}

export interface UpdateModifierDto {
    name?: string;
    min_select?: number;
    max_select?: number | null;
    is_required?: boolean;
    is_active?: boolean;
}

export interface ModifierOptionDto {
    id: string;
    modifier_id: string;

    name: string;
    price_adjustment: number;

    is_active: boolean;
    position: PositionType;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface CreateModifierOptionDto {
    modifier_id: string;
    name: string;
    price_adjustment?: number;
    position?: PositionType;
    is_active?: boolean;
}

export interface UpdateModifierOptionDto {
    name?: string;
    is_active?: boolean;
    price_adjustment?: number;
    position?: PositionType;
}
