"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, MapPin } from "lucide-react";
import type { AdminCreateLocationInput } from "@starter/types";
import { createLocation } from "../api";
import { useRouter } from "next/navigation";

type FormData = AdminCreateLocationInput;

export function CreateLocationForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        defaultValues: {
            name: "",
            address_line1: "",
            city: "",
            country: "DE",
            postal_code: "",
            currency_code: "EUR",
        },
    });

    const onSubmit = async (data: FormData) => {
        setIsLoading(true);
        setError(null);

        const result = await createLocation(data);

        if (result.ok) {
            // Redirect to the new location
            router.push(`/${result.data.location}`);
        } else {
            setError(result.error.message || "Fehler beim Erstellen des Standorts");
        }

        setIsLoading(false);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
            <Card className="w-full max-w-lg shadow-xl">
                <CardHeader className="text-center space-y-2">
                    <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-primary/5 pointer-events-none" />
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                        <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">Ersten Standort erstellen</CardTitle>
                    <CardDescription>
                        Erstellen Sie Ihren ersten Standort, um loszulegen.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {error && (
                            <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 rounded-lg">
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="name">Standortname *</Label>
                            <Input
                                id="name"
                                placeholder="z.B. Restaurant Hauptstraße"
                                {...register("name", { required: "Name ist erforderlich" })}
                            />
                            {errors.name && (
                                <p className="text-sm text-red-500">{errors.name.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address_line1">Adresse *</Label>
                            <Input
                                id="address_line1"
                                placeholder="Hauptstraße 1"
                                {...register("address_line1", { required: "Adresse ist erforderlich" })}
                            />
                            {errors.address_line1 && (
                                <p className="text-sm text-red-500">{errors.address_line1.message}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="postal_code">PLZ</Label>
                                <Input
                                    id="postal_code"
                                    placeholder="12345"
                                    {...register("postal_code")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">Stadt *</Label>
                                <Input
                                    id="city"
                                    placeholder="Berlin"
                                    {...register("city", { required: "Stadt ist erforderlich" })}
                                />
                                {errors.city && (
                                    <p className="text-sm text-red-500">{errors.city.message}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="country">Land *</Label>
                                <Input
                                    id="country"
                                    placeholder="DE"
                                    {...register("country", { required: "Land ist erforderlich" })}
                                />
                                {errors.country && (
                                    <p className="text-sm text-red-500">{errors.country.message}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="currency_code">Währung *</Label>
                                <Input
                                    id="currency_code"
                                    placeholder="EUR"
                                    {...register("currency_code", { required: "Währung ist erforderlich" })}
                                />
                                {errors.currency_code && (
                                    <p className="text-sm text-red-500">{errors.currency_code.message}</p>
                                )}
                            </div>
                        </div>

                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Wird erstellt...
                                </>
                            ) : (
                                "Standort erstellen"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
