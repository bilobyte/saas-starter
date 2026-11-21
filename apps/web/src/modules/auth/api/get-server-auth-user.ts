import { getSupabaseServerClient } from "@/lib/supabase/server-client";

export async function getServerAuthUser() {
    const supabase = await getSupabaseServerClient();
    return await supabase.auth.getUser();
}
