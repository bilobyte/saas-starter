import type { ManagedBy } from "@/dtos/common";
import type { GetParams, ListParams } from "@/http/common";

export type ModifierDefinitionInclude = "*";

export interface ModifierDefinitionListParams extends ListParams<
    ModifierDefinitionInclude,
    {
        modifier_definition_id?: string;
        managed_by?: ManagedBy;
    }
> { }

export interface ModifierDefinitionGetParams extends GetParams<ModifierDefinitionInclude> { }