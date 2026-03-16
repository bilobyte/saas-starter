"use client";

import { useState } from "react";
import type { AdminProductDefinition } from "@starter/types";
import { Badge } from "@/components/ui/badge";
import { Pencil } from "lucide-react";
import { DetailsCard, DetailsCardRow } from "@/components/common/details-card";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThumbnailCard } from "./thumbnail-card";
import { EditProductDefinitionGeneralDrawer } from "../drawers/edit-product-definition-general-drawer";

interface ProductGeneralCardProps {
    product: AdminProductDefinition;
}

export function ProductGeneralCard({ product }: ProductGeneralCardProps) {
    const [editOpen, setEditOpen] = useState(false);
    const router = useRouter();

    return (
        <div className="flex flex-col sm:flex-row items-stretch gap-4">
            <div className="w-full sm:w-1/3 sm:max-w-[240px] shrink-0">
                <ThumbnailCard product={product} />
            </div>
            <div className="flex-1 min-w-0">
                <DetailsCard
                    title={
                        <div className="font-serif text-2xl">
                            {product.title}
                        </div>
                    }
                    menuItems={[
                        {
                            label: "Bearbeiten",
                            icon: Pencil,
                            onClick: () => setEditOpen(true),
                        },
                    ]}
                >
                    <DetailsCardRow
                        label="Produkt-ID"
                        value={<span className="font-mono text-xs">{product.identity ?? "–"}</span>}
                    />
                    <DetailsCardRow
                        label="Kategorie"
                        value={
                            <Badge
                                variant="outline"
                                className={cn(product.category_definition && "cursor-pointer")}
                                onClick={() => {
                                    if (!product.category_definition) return;
                                    router.push(`/products/categories/${product.category_definition.id}`);
                                }}
                            >
                                {product.category_definition?.name ?? "–"}
                            </Badge>
                        }
                    />
                    <DetailsCardRow
                        label="Beschreibung"
                        value={
                            product.description ? (
                                <div
                                    className="prose prose-sm max-w-none text-sm"
                                    dangerouslySetInnerHTML={{ __html: product.description }}
                                />
                            ) : (
                                "Keine Beschreibung hinterlegt."
                            )
                        }
                    />
                </DetailsCard>
            </div>
            <EditProductDefinitionGeneralDrawer
                product={product}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </div >
    );
}
