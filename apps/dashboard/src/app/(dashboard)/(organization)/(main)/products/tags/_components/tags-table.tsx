"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { useDeleteTag } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import { AdminTag } from "@starter/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Tag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { DataTable } from "@/components/common/data-table";

const columns: ColumnDef<AdminTag>[] = [
    {
        accessorKey: "name",
        header: "Tag",
        cell: ({ row }) => {
            const tag = row.original;
            return (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                        <Tag className="size-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                        <div className="font-medium truncate">{tag.name}</div>
                        <div className="text-muted-foreground text-xs truncate">{tag.key}</div>
                    </div>
                </div>
            );
        },
    },
    {
        id: "type",
        header: "Typ",
        cell: ({ row }) => {
            return row.original.is_system ? (
                <Badge variant="secondary">System</Badge>
            ) : (
                <Badge variant="outline">Benutzerdefiniert</Badge>
            );
        },
    },
    {
        id: "actions",
        header: "",
        cell: ({ row }) => <TagActions tag={row.original} />,
        size: 50,
        enableSorting: false,
    },
];

function TagActions({ tag }: { tag: AdminTag }) {
    const router = useRouter();
    const deleteTag = useDeleteTag();
    const prompt = usePrompt();

    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const confirmed = await prompt({
            title: "Tag löschen",
            description: `Du bist dabei den Tag "${tag.name}" zu löschen. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
        });

        if (confirmed) {
            deleteTag.mutate(tag.id);
        }
    };

    return (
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
                            router.push(`/products/tags/${tag.id}`);
                        }}
                    >
                        <Pencil className="mr-2 size-4" />
                        Bearbeiten
                    </DropdownMenuItem>
                    {!tag.is_system && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                variant="destructive"
                                onClick={handleDelete}
                                disabled={deleteTag.isPending}
                            >
                                <Trash2 className="mr-2 size-4" />
                                Löschen
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}

interface TagsTableProps {
    tags: AdminTag[];
    isLoading?: boolean;
}

export function TagsTable({ tags, isLoading }: TagsTableProps) {
    const router = useRouter();

    return (
        <DataTable
            data={tags}
            columns={columns}
            isLoading={isLoading}
            search={{
                placeholder: "Tags suchen...",
            }}
            getRowClassName={(tag) => tag.is_system ? "bg-muted/50" : ""}
            onRowClick={(tag) => router.push(`/products/tags/${tag.id}`)}
            emptyMessage="Noch keine Tags vorhanden"
        />
    );
}
