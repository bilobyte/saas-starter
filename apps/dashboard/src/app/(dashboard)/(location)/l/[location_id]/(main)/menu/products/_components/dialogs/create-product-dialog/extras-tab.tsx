"use client";

import { UseFormReturn } from "react-hook-form";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useModifiers } from "@/modules/catalog/hooks/queries";
import { AdminModifierListParams } from "@starter/types";
import { CreateProductFormData } from "./create-product-dialog";

interface ExtrasTabProps {
    form: UseFormReturn<CreateProductFormData>;
    filter?: AdminModifierListParams["filter"];
    onOpenExtrasDrawer: () => void;
}

export function ExtrasTab({ form, filter, onOpenExtrasDrawer }: ExtrasTabProps) {
    const selectedModifierDefinitionIds = form.watch("modifier_definition_ids");

    const { data: modifiers, isLoading } = useModifiers({
        filter,
        pagination: { limit: 200, offset: 0 },
    });

    const selectedModifiers = (modifiers ?? []).filter((modifier) =>
        selectedModifierDefinitionIds.includes(modifier.modifier_definition_id)
    );

    return (
        <section className="space-y-6">
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">Extras</h2>
                <p className="text-sm text-muted-foreground">
                    Wähle die Extra-Gruppen aus, die beim Produkt verfügbar sein sollen.
                </p>
            </div>

            {isLoading ? (
                <p className="text-sm text-muted-foreground">Extras werden geladen...</p>
            ) : selectedModifiers.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-10 text-center">
                    <p className="text-sm text-muted-foreground">Noch keine Extras ausgewählt.</p>
                    <Button type="button" variant="outline" size="sm" onClick={onOpenExtrasDrawer}>
                        <Plus className="size-4" />
                        Extra hinzufügen
                    </Button>
                </div>
            ) : (
                <div className="space-y-2">
                    {selectedModifiers.map((modifier) => (
                        <div key={modifier.id} className="rounded-md border bg-muted/20 px-3 py-2">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">{modifier.name}</span>
                                    {modifier.is_required && (
                                        <Badge variant="secondary">Pflicht</Badge>
                                    )}
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {modifier.options?.length ?? 0} Optionen
                                </span>
                            </div>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={onOpenExtrasDrawer} className="mt-1">
                        <Plus className="size-4" />
                        Extra hinzufügen
                    </Button>
                </div>
            )}
        </section>
    );
}
