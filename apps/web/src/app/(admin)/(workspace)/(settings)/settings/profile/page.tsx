"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { PageContainer } from "@/components/layout/page-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getMyProfile, updateMyProfile } from "@/modules/user-profile/api";
import { useAuth } from "@/modules/auth/context/auth-context";
import { PageHeaderDeprecated } from "@/components/layout/page-header_deprecated";

type ProfileForm = {
    display_name?: string | null;
    phone?: string | null;
    avatar_url?: string | null;
};

export default function SettingsProfilePage() {
    const { refetchUser } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ProfileForm>({
        defaultValues: {
            display_name: "",
            phone: "",
            avatar_url: "",
        },
    });

    useEffect(() => {
        const loadProfile = async () => {
            setIsLoading(true);
            const result = await getMyProfile();
            if (!result.error) {
                reset({
                    display_name: result.data.profile.display_name ?? "",
                    phone: result.data.profile.phone ?? "",
                    avatar_url: result.data.profile.avatar_url ?? "",
                });
                setError(null);
            } else {
                setError(result.error.message ?? "Profil konnte nicht geladen werden.");
            }
            setIsLoading(false);
        };
        loadProfile();
    }, [reset]);

    const onSubmit = async (data: ProfileForm) => {
        setIsSaving(true);
        setSuccess(null);
        setError(null);
        const result = await updateMyProfile(data);
        if (!result.error) {
            setSuccess("Profil wurde aktualisiert.");
            await refetchUser();
        } else {
            setError(result.error.message ?? "Profil konnte nicht aktualisiert werden.");
        }
        setIsSaving(false);
    };

    return (
        <PageContainer className="gap-6">
            <PageHeaderDeprecated
                title="Profil"
                description="Verwalten Sie Ihr Benutzerprofil fuer den Starter."
            />

            <Card>
                <CardHeader>
                    <CardTitle>Mein Profil</CardTitle>
                    <CardDescription>Aktualisieren Sie Ihre persoenlichen Daten.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="text-sm text-muted-foreground">Lade Profil...</div>
                    ) : (
                        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="display_name">Anzeigename</Label>
                                <Input id="display_name" {...register("display_name")} />
                                {errors.display_name && (
                                    <p className="text-xs text-destructive">{errors.display_name.message}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Telefon</Label>
                                <Input id="phone" {...register("phone")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="avatar_url">Avatar URL</Label>
                                <Input id="avatar_url" {...register("avatar_url")} />
                            </div>
                            <div className="md:col-span-2 flex items-center gap-3">
                                <Button type="submit" disabled={isSaving}>
                                    {isSaving ? "Speichern..." : "Profil speichern"}
                                </Button>
                                {success && <span className="text-xs text-emerald-600">{success}</span>}
                                {error && <span className="text-xs text-destructive">{error}</span>}
                            </div>
                        </form>
                    )}
                </CardContent>
            </Card>
        </PageContainer>
    );
}
