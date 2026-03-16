export interface LocationDto {
    id: string;
    name: string;

    address_line1: string;
    address_line2?: string | null;
    city: string;
    postal_code: string;
    country_code: string;
    country: string;

    is_active: boolean;

    timezone: string;

    currency_code: string;

    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
}

export interface CreateLocationDto {
    name: string;

    address_line1: string;
    address_line2?: string;
    city: string;
    postal_code: string;
    country_code: string;
    country: string;

    is_active?: boolean;

    /** Default: "UTC" Berlin */
    timezone?: string;

    /** Default: "EUR" */
    currency_code?: string;
}

export interface UpdateLocationDto {
    name?: string;

    address_line1?: string;
    address_line2?: string;
    city?: string;
    postal_code?: string;
    country_code?: string;
    country?: string;

    is_active?: boolean;

    timezone?: string;

    currency_code?: string;
}