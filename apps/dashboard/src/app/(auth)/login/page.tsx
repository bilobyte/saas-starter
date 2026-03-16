import { LoginForm } from "./_components/LoginForm";
import { redirect } from "next/navigation";
import { getServerAuthUser } from "@/modules/auth/api/get-server-auth-user";

export default async function LoginPage() {
    const { data: { user } } = await getServerAuthUser();
    if (user) redirect("/");

    return <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <LoginForm />
    </div>
}
