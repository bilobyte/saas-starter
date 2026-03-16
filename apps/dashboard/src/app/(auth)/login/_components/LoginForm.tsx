"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction } from "@/modules/auth/api/login";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";

async function login(input: { email: string; password: string }) {
    const result = await loginAction(input);

    if (result.error || !result.data) {
        throw new Error(result.error?.message ?? "Login fehlgeschlagen");
    }

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.auth.setSession(result.data.session);

    if (error) {
        throw new Error(error.message);
    }

    return result.data;
}

export function LoginForm() {
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    const { mutateAsync, isPending, error } = useMutation({
        mutationFn: login,
    });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        try {
            await mutateAsync({
                email: formData.get("email") as string,
                password: formData.get("password") as string,
            });
            router.replace("/");
        } catch {
            // Error state is already set by the mutation
        }
    };
    return (
        <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="space-y-1 text-center">
                <CardTitle className="text-2xl font-bold">Anmelden</CardTitle>
                <CardDescription>
                    Geben Sie Ihre Zugangsdaten ein
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">E-Mail</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            required
                            disabled={isPending}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Passwort</Label>
                        <div className="relative">
                            <Input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                required
                                disabled={isPending}
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                tabIndex={-1}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.p
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="text-sm text-destructive text-center"
                            >
                                {error.message}
                            </motion.p>
                        )}
                    </AnimatePresence>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={isPending}
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Anmeldung...
                            </>
                        ) : (
                            "Anmelden"
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
