import { LoginForm } from "./_components/LoginForm";
import { SetupForm } from "./_components/SetupForm";
import { getSetupStatus } from "@/modules/system/api/get-setup-status";
import { redirect } from "next/navigation";
import { getServerAuthUser } from "@/modules/auth/api/get-server-auth-user";

export default async function LoginPage() {
    const { data: { user } } = await getServerAuthUser();
    if (user) redirect("/");

    const { data: data, error } = await getSetupStatus();

    if (error) {
        console.log("error", error);
        return <div>Error: {error.message}</div>;
    }

    return <div className="min-h-screen flex items-center justify-center bg-background p-4">
        {data?.initialized ? <LoginForm /> : <SetupForm />}
    </div>
}