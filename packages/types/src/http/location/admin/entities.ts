import { LocationDto } from "@/dtos";

export interface AdminLocation extends LocationDto {
    can_manage: boolean;
}