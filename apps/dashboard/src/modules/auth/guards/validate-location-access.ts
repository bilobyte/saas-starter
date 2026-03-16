import { getLocation } from "@/modules/location/api";
import { redirect } from "next/navigation";

export async function validateLocationAccess(locationId: string) {
    const result = await getLocation(locationId);

    if (result.error) {
        console.error(result.error.message);
        redirect("/unauthorized");
    }

    const location = result.data.location;

    if (!location?.can_manage) {
       redirect("/unauthorized");
    }

    // implicit allow
}