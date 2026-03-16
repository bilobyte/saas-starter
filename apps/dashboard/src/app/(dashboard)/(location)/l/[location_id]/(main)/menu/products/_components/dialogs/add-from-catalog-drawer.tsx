"use client";

import { useMemo, useState } from "react";
import { FolderOpen, Grid2x2, Loader2, Search, UtensilsCrossed } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useProductDefinitions } from "@/modules/catalog/hooks/queries";
import { useCreateProductFromDefinition } from "@/modules/catalog/hooks/mutations";
import { AdminProductDefinition, CategoryDefinitionDto } from "@starter/types";

interface AddFromCatalogDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function AddFromCatalogDrawer({ open, onOpenChange }: AddFromCatalogDrawerProps) {
    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
    const [selectedDefinition, setSelectedDefinition] = useState<AdminProductDefinition | null>(null);

    const { data, isLoading } = useProductDefinitions({
        filter: { managed_by: "organization" },
        include: ["variants", "category"],
        pagination: { limit: 200, offset: 0 },
    });

    const createFromDefinition = useCreateProductFromDefinition();

    const definitions = data?.product_definitions ?? [];

    const categories = useMemo((): CategoryDefinitionDto[] => {
        const seen = new Set<string>();
        const result: CategoryDefinitionDto[] = [];
        for (const d of definitions) {
            if (d.category_definition && !seen.has(d.category_definition.id)) {
                seen.add(d.category_definition.id);
                result.push(d.category_definition);
            }
        }
        return result.sort((a, b) => a.name.localeCompare(b.name));
    }, [definitions]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return definitions.filter((d) => {
            const matchesSearch = !q || d.title.toLowerCase().includes(q);
            const matchesCategory = !categoryId || d.category_definition_id === categoryId;
            return matchesSearch && matchesCategory;
        });
    }, [definitions, search, categoryId]);

    const handleClose = () => {
        setSearch("");
        setCategoryId(undefined);
        setSelectedDefinition(null);
        onOpenChange(false);
    };

    const handleAdd = async (status: "draft" | "published") => {
        if (!selectedDefinition) return;
        await createFromDefinition.mutateAsync({
            product_definition_id: selectedDefinition.id,
            status,
        });
        handleClose();
    };

    const isPending = createFromDefinition.isPending;

    return (
        <Drawer open={open} onOpenChange={(isOpen) => { if (!isOpen) handleClose(); }}>
            <Drawer.Content className="w-[680px] max-w-[95vw]">
                <Drawer.Header>
                    <Drawer.Title>Aus Katalog hinzufügen</Drawer.Title>
                    <Drawer.Description>
                        Wähle ein Produkt aus dem Organisationskatalog, um es für diesen Standort hinzuzufügen.
                    </Drawer.Description>
                </Drawer.Header>

                <Drawer.Body className="space-y-4">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Produkt suchen..."
                            className="pl-9"
                        />
                    </div>

                    {!isLoading && categories.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                            <FilterChip
                                active={!categoryId}
                                onClick={() => setCategoryId(undefined)}
                                icon={<Grid2x2 className="size-3.5" />}
                            >
                                Alle
                            </FilterChip>
                            {categories.map((cat) => (
                                <FilterChip
                                    key={cat.id}
                                    active={categoryId === cat.id}
                                    onClick={() => setCategoryId(categoryId === cat.id ? undefined : cat.id)}
                                    icon={<FolderOpen className="size-3.5" />}
                                >
                                    {cat.name}
                                </FilterChip>
                            ))}
                        </div>
                    )}

                    <div className="rounded-lg border">
                        <div className="max-h-[48vh] overflow-auto">
                            {isLoading ? (
                                <div className="flex items-center justify-center p-6">
                                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                                </div>
                            ) : filtered.length === 0 ? (
                                <div className="flex flex-col items-center gap-2 p-6 text-center">
                                    <div className="inline-flex size-10 items-center justify-center rounded-full bg-muted">
                                        <UtensilsCrossed className="size-5 text-muted-foreground" />
                                    </div>
                                    <p className="text-sm text-muted-foreground">Keine Produkte gefunden.</p>
                                </div>
                            ) : (
                                <ul className="divide-y">
                                    {filtered.map((definition) => {
                                        const isSelected = selectedDefinition?.id === definition.id;
                                        const variantCount = definition.variant_definitions?.length ?? 0;
                                        return (
                                            <li key={definition.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedDefinition(isSelected ? null : definition)}
                                                    className={cn(
                                                        "flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-muted/40",
                                                        isSelected && "bg-primary/5",
                                                    )}
                                                >
                                                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                                                        {definition.image_url ? (
                                                            <img
                                                                src={definition.image_url}
                                                                alt={definition.title}
                                                                className="size-10 object-cover"
                                                            />
                                                        ) : (
                                                            <UtensilsCrossed className="size-4 text-muted-foreground" />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className={cn("font-medium", isSelected && "text-primary")}>
                                                            {definition.title}
                                                        </p>
                                                        <div className="mt-0.5 flex items-center gap-2">
                                                            {definition.category_definition && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {definition.category_definition.name}
                                                                </span>
                                                            )}
                                                            <span className="text-xs text-muted-foreground">
                                                                {variantCount} {variantCount === 1 ? "Variante" : "Varianten"}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {isSelected && (
                                                        <Badge variant="secondary">Ausgewählt</Badge>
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
                        {selectedDefinition ? `„${selectedDefinition.title}" ausgewählt` : "Kein Produkt ausgewählt"}
                    </p>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>
                            Abbrechen
                        </Button>
                        <Button
                            type="button"
                            disabled={!selectedDefinition || isPending}
                            onClick={() => handleAdd("draft")}
                        >
                            {isPending ? <Loader2 className="size-4 animate-spin" /> : "Als Entwurf"}
                        </Button>
                        <Button
                            type="button"
                            disabled={!selectedDefinition || isPending}
                            onClick={() => handleAdd("published")}
                        >
                            {isPending ? <Loader2 className="size-4 animate-spin" /> : "Veröffentlichen"}
                        </Button>
                    </div>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer>
    );
}

function FilterChip({
    active,
    onClick,
    icon,
    children,
}: {
    active: boolean;
    onClick: () => void;
    icon?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
            )}
        >
            {icon && <span className="opacity-80">{icon}</span>}
            {children}
        </button>
    );
}
