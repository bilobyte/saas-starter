export type RequestUser = {
    id: string;
    email: string;
    role?: string | null;
};

export type AuthContext = {
    user: RequestUser;
    locationId: string;
};