import { PublicLocation } from "./entities";

export interface PublicLocationsListResponse {
    locations: PublicLocation[];
}

export interface PublicLocationResponse {
    location: PublicLocation;
}
