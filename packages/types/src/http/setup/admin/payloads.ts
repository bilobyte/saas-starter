export type InitializeOrganizationInput = {
    name: string;
};

export type InitializeUserInput = {
    email: string;
    password: string;
    displayName?: string;
};

export type InitializeLocationInput = {
    name: string;
    address_line1: string;
    city: string;
    postal_code: string;
    country: string;
    country_code: string;
    currency_code: string;
};

export type InitializeInput = {
    user: InitializeUserInput;
    organization: InitializeOrganizationInput;
    location: InitializeLocationInput;
};