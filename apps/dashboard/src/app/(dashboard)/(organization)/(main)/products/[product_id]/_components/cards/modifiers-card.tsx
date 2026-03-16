"use client";

import { useState } from "react";
import type { AdminProductDefinition } from "@starter/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Package, Pencil, Plus } from "lucide-react";
import { EditProductDefinitionModifiersDrawer } from "../drawers/edit-product-definition-modifiers-drawer";
import { formatPriceFromCents } from "@/lib/utils/money";

interface ModifiersCardProps {
    product: AdminProductDefinition;
}

export function ModifiersCard({ product }: ModifiersCardProps) {
    const [editOpen, setEditOpen] = useState(false);
    const modifierDefinitions = product.modifier_definitions ?? [];

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Extras</CardTitle>
                        <Button size={"icon"} variant={"ghost"} onClick={() => setEditOpen(true)}>
                            <Plus />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-2">
                    {modifierDefinitions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Keine Extras zugewiesen.</p>
                    ) : (
                        modifierDefinitions.map((modifier) => (
                            <div
                                key={modifier.id}
                                className="space-y-3 rounded-md border px-3 py-3"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">{modifier.name}</p>
                                        <div className="flex flex-wrap gap-1">
                                            <Badge variant={modifier.is_required ? "default" : "secondary"}>
                                                {modifier.is_required ? "Pflicht" : "Optional"}
                                            </Badge>
                                            <Badge variant="outline">
                                                Min. {modifier.min_select}
                                            </Badge>
                                            <Badge variant="outline">
                                                {modifier.max_select == null
                                                    ? "Keine Obergrenze"
                                                    : `Max. ${modifier.max_select}`}
                                            </Badge>
                                        </div>
                                    </div>
                                    <Badge variant="secondary">
                                        {modifier.option_definitions.length}{" "}
                                        {modifier.option_definitions.length === 1 ? "Option" : "Optionen"}
                                    </Badge>
                                </div>

                                <div className="space-y-2">
                                    {modifier.option_definitions.length === 0 ? (
                                        <p className="text-xs text-muted-foreground">
                                            Keine Optionen definiert.
                                        </p>
                                    ) : (
                                        modifier.option_definitions.map((option) => (
                                            <div
                                                key={option.id}
                                                className="flex items-center justify-between gap-3 rounded-sm bg-muted/40 px-2.5 py-2"
                                            >
                                                <span className="text-sm">{option.name}</span>
                                                <span className="text-xs font-medium tabular-nums text-muted-foreground">
                                                    {option.price_adjustment === 0
                                                        ? "Ohne Aufpreis"
                                                        : `+${formatPriceFromCents(option.price_adjustment)}`}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <EditProductDefinitionModifiersDrawer
                product={product}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
