import { AdminCustomer, CustomerSummaryDto } from "@starter/types";

export function toAdminCustomer(dto: CustomerSummaryDto): AdminCustomer {
    return dto;
}
