"use client";

import { useState } from "react";
import type { AdminProductDefinition, AdminProductVariantDefinition } from "@starter/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Plus } from "lucide-react";
import { formatPriceFromCents } from "@/lib/utils/money";
import { EditProductVariantDefinitionDrawer } from "../drawers/edit-product-variant-definition-drawer";

interface VariantsCardProps {
    product: AdminProductDefinition;
}

export function VariantsCard({ product }: VariantsCardProps) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState<AdminProductVariantDefinition | undefined>();
    const variants = (product.variant_definitions ?? []).sort((a, b) => a.price.amount - b.price.amount);

    const openCreate = () => {
        setSelectedVariant(undefined);
        setDrawerOpen(true);
    };

    const openEdit = (variant: AdminProductVariantDefinition) => {
        setSelectedVariant(variant);
        setDrawerOpen(true);
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="leading-none">Varianten</CardTitle>
                        <Button size={"icon"} variant={"ghost"} onClick={openCreate}>
                            <Plus />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {variants.length === 0 ? (
                        <p className="text-sm text-center text-muted-foreground">Keine Varianten vorhanden.</p>
                    ) : (
                        <div className="divide-y divide-border">
                            {variants.map((variant) => (
                                <button
                                    key={variant.id}
                                    type="button"
                                    onClick={() => openEdit(variant)}
                                    className="group flex w-full items-center gap-3 py-2.5 text-left transition-all first:pt-0 last:pb-0 cursor-pointer"
                                >
                                    <span className="flex-1 text-sm font-medium">
                                        {variant.title}
                                    </span>
                                    {variant.is_default && (
                                        <Badge variant="secondary">
                                            Standard
                                        </Badge>
                                    )}
                                    {!variant.is_active && (
                                        <Badge variant="outline">
                                            Inaktiv
                                        </Badge>
                                    )}
                                    <span className="text-sm font-semibold tabular-nums">
                                        {formatPriceFromCents(variant.price.amount)}
                                    </span>
                                    <ChevronRight className="size-4 text-muted-foreground/50 transition-all group-hover:text-primary group-hover:translate-x-0.5" />
                                </button>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <EditProductVariantDefinitionDrawer
                productDefinitionId={product.id}
                variant={selectedVariant}
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
            />
        </>
    );
}
