import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { redirect } from "next/navigation";

export async function logout() {
    const supabase = getSupabaseBrowserClient();    
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.log("Failed to logout:", error);
        return;
    }
    redirect("/login");
}