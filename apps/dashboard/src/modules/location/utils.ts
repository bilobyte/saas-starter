import { LOCATION_ID_KEY } from "./constants";
import Cookies from 'js-cookie'

export function locationScopedHref(href: string, locationId: string) {
    const relative = href.startsWith("/") ? href.slice(1) : href;

    return `/l/${locationId}/${relative}`.replace(/\/$/, "");
}

export function getLocationIdFromCookie() {
    return Cookies.get(LOCATION_ID_KEY)
}

export function setLocationCookie(locationId: string) {
    Cookies.set(LOCATION_ID_KEY, locationId)
}