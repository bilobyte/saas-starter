export interface OrganizationDto {
    id: string;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface CreateOrganizationDto {
    id?: string;
    name: string;
}

export interface UpdateOrganizationDto {
    name?: string;
}
