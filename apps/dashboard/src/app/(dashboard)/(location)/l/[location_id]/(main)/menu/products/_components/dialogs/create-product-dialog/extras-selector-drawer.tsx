"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Search, Sparkles } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useModifiers } from "@/modules/catalog/hooks/queries";
import { AdminModifierListParams } from "@starter/types";

interface ExtrasSelectorDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedIds: string[];
    filter?: AdminModifierListParams["filter"];
    onApply: (selectedIds: string[]) => void;
}

export function ExtrasSelectorDrawer({
    open,
    onOpenChange,
    selectedIds,
    filter,
    onApply,
}: ExtrasSelectorDrawerProps) {
    const [search, setSearch] = useState("");
    const [localSelectedIds, setLocalSelectedIds] = useState<string[]>(selectedIds);

    const { data: modifiers, isLoading } = useModifiers({
        filter,
        pagination: {
            limit: 200,
            offset: 0,
        },
    });

    useEffect(() => {
        if (open) {
            setLocalSelectedIds(selectedIds);
            setSearch("");
        }
    }, [open, selectedIds]);

    const filteredGroups = useMemo(() => {
        const q = search.trim().toLowerCase();
        const allModifiers = modifiers ?? [];
        if (!q) return allModifiers;

        return allModifiers.filter((modifier) => {
            const inName = modifier.name.toLowerCase().includes(q);
            const inOptions = (modifier.options ?? []).some((option) =>
                option.name.toLowerCase().includes(q)
            );
            return inName || inOptions;
        });
    }, [modifiers, search]);

    const toggleSelected = (id: string) => {
        setLocalSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]
        );
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content className="w-[680px] max-w-[95vw]">
                <Drawer.Header>
                    <Drawer.Title>Extras auswählen</Drawer.Title>
                    <Drawer.Description>
                        Suchen und wählen Sie Extra-Gruppen für dieses Produkt.
                    </Drawer.Description>
                </Drawer.Header>

                <Drawer.Body className="space-y-4">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Extra suchen..."
                            className="pl-9"
                        />
                    </div>

                    <div className="rounded-lg border">
                        <div className="max-h-[56vh] overflow-auto">
                            {isLoading ? (
                                <div className="flex items-center justify-center p-6">
                                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                                </div>
                            ) : filteredGroups.length === 0 ? (
                                <div className="p-6 text-center text-sm text-muted-foreground">
                                    <div className="mb-2 inline-flex size-10 items-center justify-center rounded-full bg-muted">
                                        <Sparkles className="size-5 text-muted-foreground" />
                                    </div>
                                    <p>Keine Extras gefunden.</p>
                                </div>
                            ) : (
                                <ul className="divide-y">
                                    {filteredGroups.map((modifier) => {
                                        const isSelected = localSelectedIds.includes(modifier.modifier_definition_id);
                                        const optionCount = modifier.options?.length ?? 0;
                                        return (
                                            <li key={modifier.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleSelected(modifier.modifier_definition_id)}
                                                    className="flex w-full items-center gap-3 p-4 text-left hover:bg-muted/40"
                                                >
                                                    <div
                                                        className={cn(
                                                            "flex size-4 items-center justify-center rounded-sm border border-primary transition-all",
                                                            isSelected
                                                                ? "bg-primary text-primary-foreground"
                                                                : "opacity-50 [&_svg]:invisible"
                                                        )}
                                                    >
                                                        <Check className="size-3" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-medium">{modifier.name}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {optionCount} Optionen
                                                        </p>
                                                    </div>
                                                    {modifier.is_required && (
                                                        <Badge variant="secondary">Pflicht</Badge>
                                                    )}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>
                </Drawer.Body>

                <Drawer.Footer className="sm:justify-between">
                    <p className="text-xs text-muted-foreground">
                        {localSelectedIds.length} ausgewählt
                    </p>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Abbrechen
                        </Button>
                        <Button
                            type="button"
                            onClick={() => {
                                onApply(localSelectedIds);
                                onOpenChange(false);
                            }}
                        >
                            Übernehmen
                        </Button>
                    </div>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer>
    );
}
