"use client";
import { useState } from "react";
import type { AdminProductDefinition } from "@starter/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ImagePlus, Loader2, Camera, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useAssetDialog } from "@/modules/assets";
import { useUpdateProductDefinition } from "@/modules/catalog/hooks/mutations";

interface ThumbnailCardProps {
    product: AdminProductDefinition;
}

export function ThumbnailCard({ product }: ThumbnailCardProps) {
    const { openAssetDialog } = useAssetDialog();
    const updateProductDefinition = useUpdateProductDefinition();
    const [isPickingImage, setIsPickingImage] = useState(false);

    const isPending = isPickingImage || updateProductDefinition.isPending;

    const handlePickImage = async () => {
        if (isPending) return;
        setIsPickingImage(true);
        try {
            const asset = await openAssetDialog({ type: "image", title: "Produktbild auswählen" });
            if (asset) {
                await updateProductDefinition.mutateAsync({ id: product.id, input: { image_url: asset.url } });
            }
        } finally {
            setIsPickingImage(false);
        }
    };

    const handleRemoveImage = async () => {
        await updateProductDefinition.mutateAsync({ id: product.id, input: { image_url: null } });
    };

    if (!product.image_url) {
        return (
            <button
                type="button"
                onClick={handlePickImage}
                disabled={isPending}
                className="bg-card flex h-full min-h-[160px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border hover:border-primary/50 hover:bg-muted/40 transition-colors"
            >
                {isPending ? (
                    <Loader2 className="size-5 animate-spin text-muted-foreground" />
                ) : (
                    <>
                        <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                            <ImagePlus className="size-4 text-muted-foreground" />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-medium">Thumbnail hinzufügen</p>
                            <p className="text-xs text-muted-foreground">Klicken zum Auswählen</p>
                        </div>
                    </>
                )}
            </button>
        );
    }

    return (
        <Card className="group relative h-full min-h-[160px] w-full overflow-hidden p-0! rounded-xl">
            <img
                src={product.image_url}
                alt={product.title}
                className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Hover overlay */}
            <button
                type="button"
                onClick={handlePickImage}
                disabled={isPending}
                className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40"
            >
                <span className="flex cursor-pointer items-center gap-2 rounded-full bg-black/50 px-4 py-1.5 text-sm font-medium text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                    {isPending
                        ? <Loader2 className="size-4 animate-spin" />
                        : <><Camera className="size-4" /> Ändern</>
                    }
                </span>
            </button>

            {/* Actions menu */}
            <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="icon" className="size-7 shadow-sm">
                            <MoreHorizontal className="size-3.5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={handlePickImage} disabled={isPending}>
                            <Pencil className="mr-2 size-4" />
                            Ändern
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={handleRemoveImage}
                            disabled={isPending}
                            className="text-destructive focus:text-destructive"
                        >
                            <Trash2 className="mr-2 size-4" />
                            Entfernen
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </Card>
    );
}
