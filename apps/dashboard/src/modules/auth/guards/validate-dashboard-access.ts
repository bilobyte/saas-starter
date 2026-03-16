import { redirect } from "next/navigation";
import { canManageLocation, isOwner } from "../policy/roles";
import { getServerAuthUser } from "../api/get-server-auth-user";

type Params = {
  no_redirect: boolean
}

// todo: improve
export async function validateDashboardAccess(params?: Params) {
  const { data: { user } } = await getServerAuthUser();

  if (!user) redirect("/login");

  // Owner dashboard only
  if (isOwner(user)) return true;

  // Location managers go to location area
  if (canManageLocation(user)) redirect("/l");

  // Any other role or missing role: deny hard
  if (!params?.no_redirect)
    redirect("/unauthorized");
}