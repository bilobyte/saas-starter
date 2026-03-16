"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTag, useTagProducts } from "@/modules/catalog/hooks/queries";
import { useDeleteTag } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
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
import { PageDescription, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { PageHeader } from "@/components/layout/page-layout";
import { TagProductsTable } from "./_components/tag-products-table";
import { EditTagDrawer } from "./_components/edit-tag-drawer";
import { TagDetailSkeleton } from "./_components/tag-detail-skeleton";

export default function TagDetailPage() {
    const { tag_id } = useParams<{ tag_id: string }>();
    const router = useRouter();
    const prompt = usePrompt();
    const { data: tag, isLoading: isTagLoading, isError } = useTag(tag_id);
    const deleteTag = useDeleteTag();

    const { data: products = [], isLoading: isProductsLoading } = useTagProducts(tag?.key);

    const [editOpen, setEditOpen] = useState(false);

    const handleDelete = async () => {
        const confirmed = await prompt({
            title: "Tag löschen",
            description: `Du bist dabei den Tag "${tag?.name}" zu löschen. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
        });

        if (confirmed) {
            deleteTag.mutate(tag_id, {
                onSuccess: () => router.push("/products/tags"),
            });
        }
    };

    if (isError) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">
                        Tag konnte nicht geladen werden.
                    </p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>
                        Zurück
                    </Button>
                </div>
            </PageContainer>
        );
    }

    if (isTagLoading) {
        return (
            <PageContainer>
                <TagDetailSkeleton />
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                className="flex-row items-center"
                actions={
                    <div className="flex items-center justify-between gap-4">
                        {tag?.is_system && (
                            <Badge variant="secondary">System</Badge>
                        )}
                        <div className="flex items-center gap-3 shrink-0">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost">
                                        <MoreHorizontal className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    {!tag?.is_system && (
                                        <>
                                            <DropdownMenuItem onClick={() => setEditOpen(true)}>
                                                <Pencil />
                                                Bearbeiten
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem variant="destructive" onClick={handleDelete}>
                                                <Trash2 />
                                                Löschen
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    {tag?.is_system && (
                                        <DropdownMenuItem disabled>
                                            System-Tags können nicht bearbeitet werden
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                }
            >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border bg-muted/50">
                    <Tag className="size-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col items-start">
                    <PageTitle>
                        {tag?.name}
                    </PageTitle>
                    <PageDescription>
                        {tag?.key} · {isProductsLoading ? "…" : products.length} {products.length === 1 ? "Produkt" : "Produkte"}
                    </PageDescription>
                </div>
            </PageHeader>

            <TagProductsTable products={products} isLoading={isProductsLoading} />

            {tag && !tag.is_system && (
                <EditTagDrawer
                    tag={tag}
                    open={editOpen}
                    onOpenChange={setEditOpen}
                />
            )}
        </PageContainer>
    );
}
