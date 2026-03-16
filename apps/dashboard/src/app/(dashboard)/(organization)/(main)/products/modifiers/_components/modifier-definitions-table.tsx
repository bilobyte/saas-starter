"use client";

import { useState } from "react";
import {
    type ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { AdminModifierDefinition } from "@starter/types";
import { useDeleteModifierDefinition } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Sliders, Trash2 } from "lucide-react";
import { ModifierDefinitionDialog } from "@/app/(dashboard)/(organization)/(main)/products/modifiers/_components/dialogs/modifier-definition-dialog";

const columns: ColumnDef<AdminModifierDefinition>[] = [
    {
        accessorKey: "name",
        header: "Modifier",
        cell: ({ row }) => {
            const modifier = row.original;
            return (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                        <Sliders className="size-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                        <div className="truncate font-medium">{modifier.name}</div>
                        <div className="text-xs text-muted-foreground">
                            {modifier.option_definitions?.length ?? 0}{" "}
                            {(modifier.option_definitions?.length ?? 0) === 1 ? "Option" : "Optionen"}
                        </div>
                    </div>
                </div>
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
            const options = row.original.option_definitions ?? [];
            if (options.length === 0) {
                return <span className="text-sm text-muted-foreground">—</span>;
            }

            const shown = options.slice(0, 3);
            const rest = options.length - shown.length;

            return (
                <div className="flex flex-wrap gap-1">
                    {shown.map((option) => (
                        <Badge key={option.id} variant="secondary" className="text-xs font-normal">
                            {option.name}
                            {option.price_adjustment > 0 && (
                                <span className="ml-1 opacity-60">
                                    +{(option.price_adjustment / 100).toFixed(2)}€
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
    {
        id: "actions",
        header: "",
        cell: ({ row }) => <ModifierDefinitionActions modifierDefinition={row.original} />,
    },
];

function ModifierDefinitionActions({
    modifierDefinition,
}: {
    modifierDefinition: AdminModifierDefinition;
}) {
    const [editOpen, setEditOpen] = useState(false);
    const deleteModifierDefinition = useDeleteModifierDefinition();
    const prompt = usePrompt();

    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const confirmed = await prompt({
            title: "Modifier löschen",
            description: `Du bist dabei "${modifierDefinition.name}" zu löschen. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
            cancelText: "Abbrechen",
            variant: "destructive",
        });

        if (!confirmed) return;
        deleteModifierDefinition.mutate(modifierDefinition.id);
    };

    return (
        <>
            <div className="flex justify-end">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            className="text-muted-foreground"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <MoreHorizontal className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditOpen(true);
                            }}
                        >
                            <Pencil />
                            Bearbeiten
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={deleteModifierDefinition.isPending}
                        >
                            <Trash2 />
                            Löschen
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <ModifierDefinitionDialog
                open={editOpen}
                onOpenChange={setEditOpen}
                modifierDefinition={modifierDefinition}
            />
        </>
    );
}

interface ModifierDefinitionsTableProps {
    modifierDefinitions: AdminModifierDefinition[];
    isLoading?: boolean;
}

export function ModifierDefinitionsTable({
    modifierDefinitions,
    isLoading,
}: ModifierDefinitionsTableProps) {
    const table = useReactTable({
        data: modifierDefinitions,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Table>
            <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                            <TableHead key={header.id}>
                                {header.isPlaceholder
                                    ? null
                                    : flexRender(header.column.columnDef.header, header.getContext())}
                            </TableHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Skeleton className="size-9 rounded-md" />
                                    <div className="space-y-1.5">
                                        <Skeleton className="h-3.5 w-24" />
                                        <Skeleton className="h-2.5 w-16" />
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-3.5 w-20" /></TableCell>
                            <TableCell />
                        </TableRow>
                    ))
                ) : table.getRowModel().rows.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={columns.length} className="h-32 text-center">
                            <div className="flex flex-col items-center gap-2">
                                <Sliders className="size-8 text-muted-foreground/50" />
                                <p className="text-sm text-muted-foreground">
                                    Noch keine Modifier vorhanden
                                </p>
                            </div>
                        </TableCell>
                    </TableRow>
                ) : (
                    table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                            {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id}>
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    );
}
