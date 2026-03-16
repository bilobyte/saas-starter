import type { BundleDto, BundleComponentDto, BundleComponentItemDto } from "@/dtos/catalog/bundle";

export interface AdminBundle extends Omit<BundleDto, "components"> {
    components?: AdminBundleComponent[];
}

export interface AdminBundleComponent extends Omit<BundleComponentDto, "items"> {
    items?: AdminBundleComponentItem[];
}

export type AdminBundleComponentItem = BundleComponentItemDto;
