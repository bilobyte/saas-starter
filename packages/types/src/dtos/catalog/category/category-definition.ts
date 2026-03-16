import { ManagedBy } from "../../common";
import { ProductDefinitionDto } from "../product";

export type CategoryKind = "main" | "side" | "drink" | "dessert";

export interface CategoryDefinitionDto {
    id: string;
    managed_by: ManagedBy;
    owner_location_id: string | null;

    name: string;
    kind: CategoryKind;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    // relations
    product_definitions?: ProductDefinitionDto[]
}

export interface CreateCategoryDefinitionDto {
    managed_by: ManagedBy;
    owner_location_id?: string | null;
    name: string;
    kind: CategoryKind;
}

export interface UpdateCategoryDefinitionDto {
    name?: string;
    kind?: CategoryKind;
}
