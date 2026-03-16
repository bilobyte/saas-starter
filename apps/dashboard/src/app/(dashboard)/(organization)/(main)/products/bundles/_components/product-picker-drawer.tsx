"use client";

import { useMemo, useState } from "react";
import { Check, Filter, Search, X } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuCheckboxItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProducts, useCategories, useTags } from "@/modules/catalog/hooks/queries";
import { formatPriceFromCents } from "@/lib/utils/money";
import { AdminProduct } from "@starter/types";
import { cn } from "@/lib/utils";

// =============================================================================
// TYPES
// =============================================================================

export interface SelectedProduct {
    id: string;
    title: string;
}

interface ProductPickerDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** IDs of products already added — shown as disabled / checked */
    excludeIds?: string[];
    /** Called with the selected products when user confirms */
    onConfirm: (products: SelectedProduct[]) => void;
}

// =============================================================================
// COMPONENT
// =============================================================================

export function ProductPickerDrawer({
    open,
    onOpenChange,
    excludeIds = [],
    onConfirm,
}: ProductPickerDrawerProps) {
    const { data: productsData, isLoading: isProductsLoading } = useProducts();
    const { data: categories = [] } = useCategories();
    const { data: tags = [] } = useTags();

    const products = productsData?.products ?? [];

    // Local selection state — reset when drawer opens
    const [selected, setSelected] = useState<Map<string, SelectedProduct>>(new Map());
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCategoryId, setFilterCategoryId] = useState<string | null>(null);
    const [filterTagIds, setFilterTagIds] = useState<Set<string>>(new Set());

    // Reset state when drawer opens
    const handleOpenChange = (newOpen: boolean) => {
        if (newOpen) {
            setSelected(new Map());
            setSearchQuery("");
            setFilterCategoryId(null);
            setFilterTagIds(new Set());
        }
        onOpenChange(newOpen);
    };

    // Filtering logic
    const filteredProducts = useMemo(() => {
        let result = products;

        // Search
        const q = searchQuery.trim().toLowerCase();
        if (q) {
            result = result.filter(
                (p) =>
                    p.title.toLowerCase().includes(q) ||
                    (p.description ?? "").toLowerCase().includes(q)
            );
        }

        // Category filter
        if (filterCategoryId) {
            result = result.filter((p) => p.category_id === filterCategoryId);
        }

        // Tag filter (AND — product must have ALL selected tags)
        if (filterTagIds.size > 0) {
            result = result.filter((p) => {
                const productTagIds = new Set((p.tags ?? []).map((t) => t.id));
                return [...filterTagIds].every((tid) => productTagIds.has(tid));
            });
        }

        return result;
    }, [products, searchQuery, filterCategoryId, filterTagIds]);

    // Toggle helpers
    const toggleProduct = (product: AdminProduct) => {
        if (excludeIds.includes(product.id)) return;
        setSelected((prev) => {
            const next = new Map(prev);
            if (next.has(product.id)) {
                next.delete(product.id);
            } else {
                next.set(product.id, { id: product.id, title: product.title });
            }
            return next;
        });
    };

    const toggleTag = (tagId: string) => {
        setFilterTagIds((prev) => {
            const next = new Set(prev);
            if (next.has(tagId)) {
                next.delete(tagId);
            } else {
                next.add(tagId);
            }
            return next;
        });
    };

    const activeFilterCount = (filterCategoryId ? 1 : 0) + filterTagIds.size;

    const handleConfirm = () => {
        onConfirm(Array.from(selected.values()));
        onOpenChange(false);
    };

    const getDefaultVariantPrice = (product: AdminProduct): number | null => {
        const defaultVariant = product.variants?.find((v) => v.is_default) ?? product.variants?.[0];
        return defaultVariant?.price?.amount ?? null;
    };

    return (
        <Drawer open={open} onOpenChange={handleOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Produkte hinzufügen</Drawer.Title>
                    <Drawer.Description>
                        Wähle Produkte aus, die zu dieser Komponente gehören.
                    </Drawer.Description>
                </Drawer.Header>

                <div className="px-6 py-3 border-b space-y-3">
                    {/* Search + Filter row */}
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input
                                placeholder="Produkte suchen..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="default" className="gap-1.5 shrink-0">
                                    <Filter className="size-4" />
                                    Filter
                                    {activeFilterCount > 0 && (
                                        <Badge variant="secondary" className="ml-1 size-5 p-0 justify-center text-[10px]">
                                            {activeFilterCount}
                                        </Badge>
                                    )}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                {/* Categories */}
                                <DropdownMenuLabel>Kategorie</DropdownMenuLabel>
                                <DropdownMenuCheckboxItem
                                    checked={!filterCategoryId}
                                    onCheckedChange={() => setFilterCategoryId(null)}
                                >
                                    Alle Kategorien
                                </DropdownMenuCheckboxItem>
                                {categories.map((cat) => (
                                    <DropdownMenuCheckboxItem
                                        key={cat.id}
                                        checked={filterCategoryId === cat.id}
                                        onCheckedChange={() =>
                                            setFilterCategoryId(filterCategoryId === cat.id ? null : cat.id)
                                        }
                                    >
                                        {cat.name}
                                    </DropdownMenuCheckboxItem>
                                ))}

                                {tags.length > 0 && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuLabel>Tags</DropdownMenuLabel>
                                        {tags.map((tag) => (
                                            <DropdownMenuCheckboxItem
                                                key={tag.id}
                                                checked={filterTagIds.has(tag.id)}
                                                onCheckedChange={() => toggleTag(tag.id)}
                                            >
                                                {tag.name}
                                            </DropdownMenuCheckboxItem>
                                        ))}
                                    </>
                                )}

                                {activeFilterCount > 0 && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <div className="p-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="w-full justify-start text-xs"
                                                onClick={() => {
                                                    setFilterCategoryId(null);
                                                    setFilterTagIds(new Set());
                                                }}
                                            >
                                                <X className="size-3 mr-1.5" />
                                                Filter zurücksetzen
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Active filter chips */}
                    {activeFilterCount > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {filterCategoryId && (
                                <Badge variant="secondary" className="gap-1 pr-1">
                                    {categories.find((c) => c.id === filterCategoryId)?.name}
                                    <button
                                        type="button"
                                        onClick={() => setFilterCategoryId(null)}
                                        className="ml-0.5 rounded-full hover:bg-muted-foreground/20 p-0.5"
                                    >
                                        <X className="size-3" />
                                    </button>
                                </Badge>
                            )}
                            {[...filterTagIds].map((tagId) => {
                                const tag = tags.find((t) => t.id === tagId);
                                return tag ? (
                                    <Badge key={tagId} variant="secondary" className="gap-1 pr-1">
                                        {tag.name}
                                        <button
                                            type="button"
                                            onClick={() => toggleTag(tagId)}
                                            className="ml-0.5 rounded-full hover:bg-muted-foreground/20 p-0.5"
                                        >
                                            <X className="size-3" />
                                        </button>
                                    </Badge>
                                ) : null;
                            })}
                        </div>
                    )}
                </div>

                <Drawer.Body className="p-0">
                    {isProductsLoading ? (
                        <div className="p-6 space-y-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <Skeleton className="size-5 rounded" />
                                    <Skeleton className="size-10 rounded-md" />
                                    <div className="flex-1 space-y-1.5">
                                        <Skeleton className="h-3.5 w-32" />
                                        <Skeleton className="h-2.5 w-20" />
                                    </div>
                                    <Skeleton className="h-3.5 w-14" />
                                </div>
                            ))}
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <Search className="size-8 text-muted-foreground/40 mb-2" />
                            <p className="text-sm text-muted-foreground">
                                {searchQuery || activeFilterCount > 0
                                    ? "Keine Produkte gefunden."
                                    : "Keine Produkte vorhanden."}
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {filteredProducts.map((product) => {
                                const isExcluded = excludeIds.includes(product.id);
                                const isSelected = selected.has(product.id);
                                const price = getDefaultVariantPrice(product);

                                return (
                                    <button
                                        key={product.id}
                                        type="button"
                                        disabled={isExcluded}
                                        onClick={() => toggleProduct(product)}
                                        className={cn(
                                            "flex items-center gap-3 w-full px-6 py-3 text-left transition-colors",
                                            isExcluded
                                                ? "opacity-50 cursor-not-allowed"
                                                : "hover:bg-muted/50 cursor-pointer",
                                            isSelected && !isExcluded && "bg-primary/5"
                                        )}
                                    >
                                        <div className="shrink-0">
                                            <Checkbox
                                                checked={isExcluded || isSelected}
                                                disabled={isExcluded}
                                                className="pointer-events-none"
                                            />
                                        </div>

                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt=""
                                                className="size-10 rounded-md object-cover shrink-0"
                                            />
                                        ) : (
                                            <div className="size-10 rounded-md bg-muted/50 border shrink-0" />
                                        )}

                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm truncate">
                                                {product.title}
                                            </div>
                                            <div className="text-xs text-muted-foreground truncate">
                                                {product.category?.name ?? "Ohne Kategorie"}
                                                {product.tags && product.tags.length > 0 && (
                                                    <span className="ml-1.5 opacity-60">
                                                        · {product.tags.map((t) => t.name).join(", ")}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {price != null && (
                                            <span className="text-sm font-mono text-muted-foreground shrink-0">
                                                {formatPriceFromCents(price)}
                                            </span>
                                        )}

                                        {isExcluded && (
                                            <Badge variant="secondary" className="text-[10px] shrink-0">
                                                Bereits hinzugefügt
                                            </Badge>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </Drawer.Body>

                <Drawer.Footer>
                    <Drawer.Close asChild>
                        <Button variant="outline" type="button">
                            Abbrechen
                        </Button>
                    </Drawer.Close>
                    <Button
                        onClick={handleConfirm}
                        disabled={selected.size === 0}
                    >
                        <Check className="size-4 mr-1.5" />
                        {selected.size === 0
                            ? "Produkte auswählen"
                            : `${selected.size} ${selected.size === 1 ? "Produkt" : "Produkte"} hinzufügen`}
                    </Button>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer>
    );
}
