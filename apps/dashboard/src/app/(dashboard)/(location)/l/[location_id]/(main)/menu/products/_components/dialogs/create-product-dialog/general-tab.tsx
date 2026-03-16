"use client";

import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { SimpleEditor } from "@/components/ui/simple-editor";
import { CategorySelect } from "@/modules/catalog/components/category-select";
import { Input } from "@/components/ui/input";
import { CreateProductFormData } from "./create-product-dialog";
import { Button } from "@/components/ui/button";
import { useAssetDialog } from "@/modules/assets";
import { ImageIcon, Loader2, Pencil } from "lucide-react";
import { TagsSelect } from "@/modules/catalog/components/tags-select";

interface GeneralTabProps {
    form: UseFormReturn<CreateProductFormData>;
}

export function GeneralTab({ form }: GeneralTabProps) {
    const { openAssetDialog } = useAssetDialog();
    const [isPickingImage, setIsPickingImage] = useState(false);

    return (
        <>
            <section className="space-y-6">
                <h2 className="text-lg font-semibold">Allgemein</h2>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <div className="space-y-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Titel</FormLabel>
                                    <FormControl>
                                        <Input placeholder="z.B. Cheeseburger" {...field} autoFocus />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="category_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Kategorie</FormLabel>
                                    <FormControl>
                                        <CategorySelect
                                            value={field.value}
                                            onChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="tag_ids"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tags <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                                    <FormControl>
                                        <TagsSelect
                                            value={field.value}
                                            onChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="image_url"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Thumbnail</FormLabel>
                                <FormControl>
                                    <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
                                        <button
                                            type="button"
                                            className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border bg-muted"
                                            onClick={async () => {
                                                if (isPickingImage) return;
                                                setIsPickingImage(true);
                                                try {
                                                    const asset = await openAssetDialog({
                                                        type: "image",
                                                        title: "Produktbild auswählen",
                                                    });
                                                    if (asset) field.onChange(asset.url);
                                                } finally {
                                                    setIsPickingImage(false);
                                                }
                                            }}
                                        >
                                            {field.value ? (
                                                <img
                                                    src={field.value}
                                                    alt="Produktbild"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                    <ImageIcon className="size-8 text-muted-foreground/40" />
                                                    <span className="text-xs">Bild auswählen</span>
                                                </div>
                                            )}
                                            {isPickingImage && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                                                    <Loader2 className="size-6 animate-spin text-white" />
                                                </div>
                                            )}
                                            {!isPickingImage && field.value && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                                                    <div className="flex items-center gap-2 text-sm font-medium text-white">
                                                        <Pencil className="size-4" />
                                                        Bild ersetzen
                                                    </div>
                                                </div>
                                            )}
                                        </button>

                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={async () => {
                                                    if (isPickingImage) return;
                                                    setIsPickingImage(true);
                                                    try {
                                                        const asset = await openAssetDialog({
                                                            type: "image",
                                                            title: "Produktbild auswählen",
                                                        });
                                                        if (asset) field.onChange(asset.url);
                                                    } finally {
                                                        setIsPickingImage(false);
                                                    }
                                                }}
                                            >
                                                {field.value ? "Ersetzen" : "Wählen"}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={!field.value || isPickingImage}
                                                onClick={() => field.onChange(null)}
                                            >
                                                Entfernen
                                            </Button>
                                        </div>
                                    </div>
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Beschreibung <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                            <FormControl>
                                <SimpleEditor
                                    value={field.value ?? ""}
                                    onChange={field.onChange}
                                    placeholder="Produktbeschreibung"
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
            </section>
        </>
    );
}
