import type { ModifierListParams } from "../common/queries";

export interface PublicModifierListParams extends ModifierListParams {
    location_id: string;
}

export interface PublicModifierGetParams {
    location_id: string;
}
