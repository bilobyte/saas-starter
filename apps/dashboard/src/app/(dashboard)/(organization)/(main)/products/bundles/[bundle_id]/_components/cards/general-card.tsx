"use client";

import { useState } from "react";
import type { AdminBundle } from "@starter/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil } from "lucide-react";
import { DetailRow } from "@/components/ui/detail-row";
import { EditGeneralDrawer } from "../drawers/edit-general-drawer";
import StatusBadge from "@/components/common/status-badge";
import { IS_ACTIVE_BADGE_CONFIG } from "@/modules/catalog/constants";

interface GeneralCardProps {
    bundle: AdminBundle;
}

export function GeneralCard({ bundle }: GeneralCardProps) {
    const [editOpen, setEditOpen] = useState(false);

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <CardTitle>Allgemein</CardTitle>
                            <CardDescription>Basisdaten dieses Menüs.</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="size-8">
                                        <MoreHorizontal className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setEditOpen(true)}>
                                        <Pencil className="mr-2 size-4" />
                                        Bearbeiten
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <DetailRow label="Name" value={bundle.name} />
                    <DetailRow
                        label="Status"
                        value={
                            <StatusBadge config={IS_ACTIVE_BADGE_CONFIG[bundle.is_active ? "true" : "false"]} />
                        }
                    />
                    <DetailRow
                        label="Scope"
                        value={
                            <Badge variant="outline">
                                {bundle.scope === "org" ? "Organisation" : "Standort"}
                            </Badge>
                        }
                    />
                    <DetailRow
                        label="Beschreibung"
                        value={
                            bundle.description ? (
                                <div
                                    className="prose prose-sm max-w-none text-sm"
                                    dangerouslySetInnerHTML={{ __html: bundle.description }}
                                />
                            ) : (
                                "Keine Beschreibung hinterlegt."
                            )
                        }
                    />
                </CardContent>
            </Card>

            <EditGeneralDrawer bundle={bundle} open={editOpen} onOpenChange={setEditOpen} />
        </>
    );
}
