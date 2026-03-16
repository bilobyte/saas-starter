import { MarkPaymentFailedDto, MarkPaymentReceivedDto } from "../../../dtos/payment";

export interface AdminPaymentMarkReceivedInput extends MarkPaymentReceivedDto { }

export interface AdminPaymentMarkFailedInput extends MarkPaymentFailedDto { }
