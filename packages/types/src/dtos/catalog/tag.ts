export type SystemTagKey = "popular";

export interface TagDto {
    id: string;

    name: string;
    key: string;

    is_system: boolean;

    created_at: string;
    updated_at: string;
}

export interface CreateTagDto {
    name: string;
}

export interface UpdateTagDto {
    name?: string;
}