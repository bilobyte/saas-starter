import { PublicCheckoutQuote } from "./entities";
import { PublicOrder } from "../../order/public";

export interface PublicCheckoutQuoteResponse {
    quote: PublicCheckoutQuote;
}

export interface PublicCheckoutPlaceOrderResponse {
    order: PublicOrder;
}
