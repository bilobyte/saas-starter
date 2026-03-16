import { makeApiRequest } from "@/lib/api-client";
import { PublicCheckoutQuoteInput, PublicCheckoutQuoteResponse } from "@starter/types";

const LOCATION_HEADER_KEY = "x-location-id";

function buildLocationHeaders(locationId?: string): Record<string, string> | undefined {
    if (!locationId) return undefined;
    return { [LOCATION_HEADER_KEY]: locationId };
}

export async function quoteCheckout(input: PublicCheckoutQuoteInput, locationId?: string) {
    return makeApiRequest<PublicCheckoutQuoteResponse, string, PublicCheckoutQuoteInput>({
        method: "POST",
        path: "/public/checkout/quote",
        data: input,
        headers: buildLocationHeaders(locationId),
    });
}
