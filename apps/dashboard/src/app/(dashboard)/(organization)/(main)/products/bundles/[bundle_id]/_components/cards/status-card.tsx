"use client";

import type { AdminBundle } from "@starter/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailRow } from "@/components/ui/detail-row";

interface StatusCardProps {
    bundle: AdminBundle;
}

export function StatusCard({ bundle }: StatusCardProps) {
    return (
        <Card>
            <CardHeader>
                <div className="space-y-1">
                    <CardTitle>Zeitstempel</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                <DetailRow
                    label="Erstellt"
                    value={
                        <span className="text-sm">
                            {new Date(bundle.created_at).toLocaleDateString("de-DE", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>
                    }
                />
                <DetailRow
                    label="Zuletzt aktualisiert"
                    value={
                        <span className="text-sm">
                            {new Date(bundle.updated_at).toLocaleDateString("de-DE", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>
                    }
                />
            </CardContent>
        </Card>
    );
}
