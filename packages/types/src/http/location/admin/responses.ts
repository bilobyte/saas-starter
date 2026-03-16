import { AdminLocation } from "./entities";

export type AdminLocationResponse = {
    location: AdminLocation;
}

export type AdminLocationsListResponse = {
    locations: AdminLocation[];
}