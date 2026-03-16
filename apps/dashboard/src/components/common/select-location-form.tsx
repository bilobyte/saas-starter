"use client";

import { useRouter } from "next/navigation";
import { Store, ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminLocation } from "@starter/types";

interface SelectLocationFormProps {
    locations: AdminLocation[];
}

export function SelectLocationForm({ locations }: SelectLocationFormProps) {
    const router = useRouter();

    const handleSelectLocation = (locationId: string) => {
        router.push(`/${locationId}`);
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center space-y-2">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">Standort auswählen</h1>
                    <p className="text-muted-foreground">
                        Bitte wählen Sie einen Standort aus, um fortzufahren.
                    </p>
                </div>

                <div className="grid gap-4">
                    {locations.length === 0 ? (
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <p className="text-muted-foreground mb-4">Keine Standorte verfügbar.</p>
                                <Button onClick={() => router.push("/settings/locations")}>
                                    Standort erstellen
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-3">
                            {locations.map((location) => (
                                <button
                                    key={location.id}
                                    onClick={() => handleSelectLocation(location.id)}
                                    className="group relative flex w-full items-center justify-between rounded-xl border bg-card p-4 text-left transition-all hover:border-primary hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                            <Store className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-foreground">
                                                {location.name}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {location.city}
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="text-center">
                    <Button variant="link" size="sm" onClick={() => router.push("/settings/locations")}>
                        Standorte verwalten
                    </Button>
                </div>
            </div>
        </div>
    );
}
