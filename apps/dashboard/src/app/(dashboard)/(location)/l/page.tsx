import { listLocations } from "@/modules/location/api";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { LOCATION_ID_KEY } from "@/modules/location/constants";
import { SelectLocationForm } from "@/components/common/select-location-form";

export default async function Page() {
  const cookieStore = await cookies();
  const savedLocationId = cookieStore.get(LOCATION_ID_KEY)?.value;

  const { data: { locations }, error } = await listLocations();

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Fehler</h1>
          <p className="text-muted-foreground">{error.message}</p>
        </div>
      </div>
    );
  }

  const withAccess = locations.filter((loc) => loc.can_manage);

  // No accessible locations: fail fast (or redirect to unauthorized)
  if (withAccess.length === 0) {
    redirect("/unauthorized");
  }

  // Cookie redirect only if it’s actually accessible
  if (savedLocationId && withAccess.some((l) => l.id === savedLocationId)) {
    redirect(`/l/${savedLocationId}`);
  }

  // Optional: auto-pick first accessible location
  // redirect(`/l/${withAccess[0].id}`);

  return <SelectLocationForm locations={withAccess} />;
}
