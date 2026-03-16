import { LocationDto } from "../location";

export interface OrganizationDto {
    id: string;
    name: string;
    created_at: string;
    updated_at: string;
    // Relations
    // locations: LocationDto[]; // todo: is that needed? i dont think so
}

export interface CreateOrganizationDto {
    name: string;
}

export interface UpdateOrganizationDto {
    name?: string;
}