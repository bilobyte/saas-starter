import { CreateBundleComponentDto, CreateBundleDto, UpdateBundleComponentDto, UpdateBundleDto } from "@/dtos/catalog/bundle";

export interface BundleCreateInput extends CreateBundleDto { }
export interface BundleUpdateInput extends UpdateBundleDto { }

export type BundleComponentCreateInput = CreateBundleComponentDto;
export type BundleComponentUpdateInput = UpdateBundleComponentDto;
