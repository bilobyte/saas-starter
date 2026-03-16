"use client";

import { useState } from "react";
import type { AdminProductDefinition } from "@starter/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pencil, Tag } from "lucide-react";
import { EditProductDefinitionTagsDrawer } from "../drawers/edit-product-definition-tags-drawer";
import Dropdown from "@/components/common/dropdown";

interface TagsCardProps {
    product: AdminProductDefinition;
}

export function TagsCard({ product }: TagsCardProps) {
    const [editOpen, setEditOpen] = useState(false);
    const tags = product.tags ?? [];

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Tag className="size-4" />
                            Tags
                        </CardTitle>
                        <Dropdown
                            items={[
                                {
                                    label: "Bearbeiten",
                                    onClick() {
                                        () => setEditOpen(true)
                                    },
                                    icon: Pencil
                                }
                            ]}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    {tags.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Keine Tags zugewiesen.</p>
                    ) : (
                        <div className="flex flex-wrap gap-1">
                            {tags.map((tag) => (
                                <Badge key={tag.id} variant="outline">{tag.name}</Badge>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <EditProductDefinitionTagsDrawer
                product={product}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
