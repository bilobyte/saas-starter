import { redirect } from "next/navigation";
import { isAdmin } from "../policy/roles";
import { getServerAuthUser } from "../api/get-server-auth-user";

type Params = {
  no_redirect: boolean
}

// todo: improve
export async function validateDashboardAccess(params?: Params) {
  const { data: { user } } = await getServerAuthUser();

  if (!user) redirect("/login");

  if (isAdmin(user)) return true;

  // Any other role or missing role: deny hard
  if (!params?.no_redirect)
    redirect("/unauthorized");
}
