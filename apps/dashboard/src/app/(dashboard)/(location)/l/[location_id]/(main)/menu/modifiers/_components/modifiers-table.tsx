"use client";

import { useState, useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { useModifierGroups } from "@/modules/catalog/hooks/queries";
import { useDeleteModifierGroup } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { AdminModifierGroup } from "@starter/types";
import { DataTable } from "@/components/common/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sliders, MapPin, Building2, Plus, Pencil, Trash2 } from "lucide-react";
import { ModifierDialog } from "@/modules/catalog/components/dialogs/modifier-dialog";

type ModifierScope = "all" | "managed" | "local";

export function LocationModifiersTable() {
    const locationId = useLocationId();
    const [scope, setScope] = useState<ModifierScope>("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [createOpen, setCreateOpen] = useState(false);
    const [editGroup, setEditGroup] = useState<AdminModifierGroup | undefined>(undefined);

    const deleteMutation = useDeleteModifierGroup();
    const prompt = usePrompt();

    const { data: modifierGroups, isLoading, isError } = useModifierGroups({
        filter: {
            location_id: locationId
        }
    });

    const filteredModifierGroups = useMemo(() => {
        const items = modifierGroups ?? [];

        if (scope === "managed") {
            return items.filter((group) => group.scope === "organization");
        }

        if (scope === "local") {
            return items.filter((group) => group.scope === "location");
        }

        return items;
    }, [modifierGroups, scope]);

    const handleDelete = async (group: AdminModifierGroup) => {
        if (group.scope === "organization") {
            return;
        }

        const confirmed = await prompt({
            title: "Extra-Gruppe löschen",
            description: `Bist du sicher, dass du die Extra-Gruppe "${group.name}" löschen möchtest? Dies kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
            cancelText: "Abbrechen",
            variant: "destructive",
        });
        if (confirmed) {
            deleteMutation.mutate(group.id);
        }
    };

    const columns: ColumnDef<AdminModifierGroup>[] = useMemo(() => [
        {
            accessorKey: "name",
            header: "Extra-Gruppe",
            cell: ({ row }) => {
                const group = row.original;
                return (
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                            <Sliders className="size-4 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                            <div className="font-medium truncate">{group.name}</div>
                            <div className="text-xs text-muted-foreground">
                                {group.options?.length ?? 0} {(group.options?.length ?? 0) === 1 ? "Option" : "Optionen"}
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "managed_by",
            header: "Verwaltung",
            cell: ({ row }) => {
                const isLocal = row.original.scope === "location";
                return isLocal ? (
                    <Badge variant="outline" className="shrink-0 gap-1 text-xs">
                        <MapPin className="size-3" />
                        Lokal
                    </Badge>
                ) : (
                    <Badge variant="secondary" className="shrink-0 gap-1 text-xs">
                        <Building2 className="size-3" />
                        Verwaltet
                    </Badge>
                );
            },
        },
        {
            id: "selection",
            header: "Auswahl",
            cell: ({ row }) => {
                const { min_select, max_select, is_required } = row.original;
                const parts: string[] = [];
                if (is_required) parts.push("Pflicht");
                if (min_select != null && min_select > 0) parts.push(`Min: ${min_select}`);
                if (max_select != null) parts.push(`Max: ${max_select}`);
                return (
                    <span className="text-sm text-muted-foreground">
                        {parts.length > 0 ? parts.join(" · ") : "Unbegrenzt"}
                    </span>
                );
            },
        },
        {
            id: "options",
            header: "Optionen",
            cell: ({ row }) => {
                const options = row.original.options ?? [];
                if (options.length === 0) {
                    return <span className="text-muted-foreground text-sm">—</span>;
                }
                const shown = options.slice(0, 3);
                const rest = options.length - shown.length;
                return (
                    <div className="flex flex-wrap gap-1">
                        {shown.map((opt) => (
                            <Badge key={opt.id} variant="secondary" className="text-xs font-normal">
                                {opt.name}
                                {opt.price_adjustment > 0 && (
                                    <span className="ml-1 opacity-60">
                                        +{(opt.price_adjustment / 100).toFixed(2)}€
                                    </span>
                                )}
                            </Badge>
                        ))}
                        {rest > 0 && (
                            <Badge variant="secondary" className="text-xs font-normal opacity-60">
                                +{rest}
                            </Badge>
                        )}
                    </div>
                );
            },
        },
    ], []);

    return (
        <div className="space-y-4">
            {/* Scope Filter Tabs */}
            <Tabs value={scope} onValueChange={(v) => {
                setScope(v as ModifierScope);
            }}>
                <TabsList>
                    <TabsTrigger value="all">Alle Extras</TabsTrigger>
                    <TabsTrigger value="managed">
                        <Building2 className="size-4 mr-1" />
                        Verwaltet
                    </TabsTrigger>
                    <TabsTrigger value="local">
                        <MapPin className="size-4 mr-1" />
                        Lokal
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            <DataTable
                data={filteredModifierGroups}
                columns={columns}
                isLoading={isLoading}
                isError={isError}
                onRetry={() => window.location.reload()}
                loadingRowCount={4}
                search={{
                    placeholder: "Extras nach Name suchen...",
                    value: searchQuery,
                    onChange: (value) => setSearchQuery(value),
                    filterFn: (row, query) => row.name.toLowerCase().includes(query.trim().toLowerCase()),
                }}
                emptyMessage={
                    scope === "local"
                        ? "Keine lokalen Extras vorhanden"
                        : scope === "managed"
                            ? "Keine verwalteten Extras für diesen Standort"
                            : "Noch keine Extras vorhanden"
                }
                rowActions={{
                    items: (row) => [
                        {
                            id: "edit",
                            label: "Bearbeiten",
                            icon: <Pencil className="size-4" />,
                            disabled: row.scope === "organization",
                            onSelect: () => setEditGroup(row),
                        },
                        {
                            id: "delete",
                            label: "Löschen",
                            icon: <Trash2 className="size-4" />,
                            variant: "destructive" as const,
                            disabled: row.scope === "organization",
                            separatorBefore: true,
                            onSelect: () => handleDelete(row),
                        },
                    ],
                }}
                toolbar={
                    <div className="ml-auto flex flex-wrap items-center gap-2">
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="size-4" />
                            Erstellen
                        </Button>
                    </div>
                }
            />

            {/* Create dialog */}
            <ModifierDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                managedBy="location"
                locationId={locationId}
            />

            {/* Edit dialog */}
            <ModifierDialog
                open={!!editGroup}
                onOpenChange={(open) => { if (!open) setEditGroup(undefined); }}
                modifierGroup={editGroup}
                managedBy="location"
                locationId={locationId}
            />
        </div>
    );
}
