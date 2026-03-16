import { ManagedBy, PositionType } from "../../common";
import { ProductDto } from "../product";
import { CategoryKind } from "./category-definition";

export type CategoryVisibility = "visible" | "hidden";

export interface CategoryDto {
  id: string;
  definition_id: string;
  location_id: string;
  managed_by: ManagedBy;
  visibility: CategoryVisibility;
  position: PositionType;

  name: string;
  kind: CategoryKind;

  product_count: number;

  created_at: string;
  updated_at: string;
  deleted_at: string | null;

  // relations
  products?: ProductDto[];
}

export interface CreateCategoryDto {
  location_id: string;
  name: string;
  kind: CategoryKind;
  visibility?: CategoryVisibility;
  position?: PositionType;
}

export interface UpdateCategoryDto {
  name?: string;
  kind?: CategoryKind;
  visibility?: CategoryVisibility;
  position?: PositionType;
}
