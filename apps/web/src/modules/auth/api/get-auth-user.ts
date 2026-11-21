import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";

export async function getAuthUser() {
    const supabase = getSupabaseBrowserClient();
    return await supabase.auth.getUser();
}
