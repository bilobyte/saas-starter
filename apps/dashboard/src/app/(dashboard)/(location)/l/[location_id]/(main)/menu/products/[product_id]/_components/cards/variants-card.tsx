"use client";

import { useState } from "react";
import type { AdminProduct, AdminProductVariant } from "@starter/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, Plus, Settings } from "lucide-react";
import { formatPriceFromCents } from "@/lib/utils/money";
import { VariantDrawer } from "../drawers/variant-drawer";

interface VariantsCardProps {
    product: AdminProduct;
    readonly?: boolean;
}

export function VariantsCard({ product, readonly }: VariantsCardProps) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState<AdminProductVariant | undefined>();

    const variants = product.variants ?? [];
    const canCreate = product.managed_by === "location";

    const openCreate = () => {
        setSelectedVariant(undefined);
        setDrawerOpen(true);
    };

    const openEdit = (variant: AdminProductVariant) => {
        setSelectedVariant(variant);
        setDrawerOpen(true);
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2">
                                Varianten
                                {readonly && (
                                    <Lock className="size-3.5 text-muted-foreground" />
                                )}
                            </CardTitle>
                            <CardDescription>
                                {readonly
                                    ? "Diese Varianten werden von der Organisation verwaltet."
                                    : "Preis- und Variantenstruktur für dieses Produkt."}
                            </CardDescription>
                        </div>
                        {canCreate && (
                            <Button size="sm" variant="outline" onClick={openCreate}>
                                <Plus className="mr-2 size-4" />
                                Variante hinzufügen
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-2">
                    {variants.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Keine Varianten vorhanden.</p>
                    ) : (
                        variants.map((variant) => (
                            <button
                                key={variant.id}
                                type="button"
                                onClick={() => canCreate && openEdit(variant)}
                                className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-left transition-colors hover:bg-muted/50 disabled:cursor-default disabled:hover:bg-transparent"
                                disabled={!canCreate}
                            >
                                <div className="flex min-w-0 items-center gap-2">
                                    <p className="truncate text-sm font-medium">{variant.title}</p>
                                    {variant.is_default && <Badge variant="outline">Standard</Badge>}
                                    {readonly && (
                                        <Badge variant="secondary" className="gap-1 text-xs">
                                            <Settings className="size-3" />
                                            Verwaltet
                                        </Badge>
                                    )}
                                </div>
                                <p className="font-mono text-sm">
                                    {typeof variant.base_price?.amount === "number"
                                        ? formatPriceFromCents(variant.base_price.amount)
                                        : "–"}
                                </p>
                            </button>
                        ))
                    )}
                </CardContent>
            </Card>
            <VariantDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                product={product}
                variant={selectedVariant}
            />
        </>
    );
}
