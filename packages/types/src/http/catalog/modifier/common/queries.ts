import { ManagedBy } from "@/dtos/common";
import { ListParams } from "@/http/common";

export type ModifierListParams = Omit<ListParams<
    string,
    {
        location_id?: string;
        managed_by?: ManagedBy;
    }
>, "include">;
