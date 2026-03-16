import { ManagedBy, PositionType } from "../../common";

export interface ModifierDefinitionDto {
  id: string;
  managed_by: ManagedBy;
  owner_location_id: string | null;

  name: string;

  min_select: number;
  max_select: number | null;
  is_required: boolean;

  created_at: string;
  updated_at: string;
  deleted_at: string | null;

  option_definitions: ModifierOptionDefinitionDto[];
}

export interface CreateModifierDefinitionDto {
  managed_by: ManagedBy;
  owner_location_id?: string | null;
  name: string;
  min_select?: number;
  max_select?: number | null;
  is_required?: boolean;
}

export interface UpdateModifierDefinitionDto {
  name?: string;
  min_select?: number;
  max_select?: number | null;
  is_required?: boolean;
}

export interface ModifierOptionDefinitionDto {
  id: string;
  modifier_definition_id: string;
  name: string;
  price_adjustment: number;

  position: PositionType;

  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateModifierOptionDefinitionDto {
  modifier_definition_id: string;
  name: string;
  price_adjustment?: number;
  position?: PositionType;
}

export interface UpdateModifierOptionDefinitionDto {
  name?: string;
  price_adjustment?: number;
  position?: PositionType;
}
