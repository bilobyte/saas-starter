"use client";

import { useState } from "react";
import type { AdminBundle } from "@starter/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatPriceFromCents } from "@/lib/utils/money";
import { EditPricingDrawer } from "../drawers/edit-pricing-drawer";

interface PricingCardProps {
    bundle: AdminBundle;
}

export function PricingCard({ bundle }: PricingCardProps) {
    const [editOpen, setEditOpen] = useState(false);

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <CardTitle>Preisgestaltung</CardTitle>
                        </div>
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
                </CardHeader>
                <CardContent>
                    <DetailRow
                        label="Preismodus"
                        value={
                            <Badge variant="outline">
                                {bundle.price_mode === "FIXED" ? "Fixpreis" : "Berechnet"}
                            </Badge>
                        }
                    />
                    {bundle.price_mode === "FIXED" && (
                        <DetailRow
                            label="Fixpreis"
                            value={
                                <span className="font-mono text-sm">
                                    {formatPriceFromCents(bundle.price_amount ?? 0)}
                                </span>
                            }
                        />
                    )}
                    <DetailRow
                        label="Modus-Info"
                        value={
                            <span className="text-muted-foreground text-xs">
                                {bundle.price_mode === "FIXED"
                                    ? "Das Menü hat einen festen Preis unabhängig von den enthaltenen Produkten."
                                    : "Der Preis wird aus der Summe der einzelnen Produktpreise berechnet."}
                            </span>
                        }
                    />
                </CardContent>
            </Card>

            <EditPricingDrawer bundle={bundle} open={editOpen} onOpenChange={setEditOpen} />
        </>
    );
}
