"use client";

import { useMemo, useState } from "react";
import { CategoryKind } from "@starter/types";
import {
    useCategoryDefinitions,
} from "@/modules/catalog/hooks/queries";
import {
    useCreateProductDefinition,
    useCreateProductVariantDefinition,
} from "@/modules/catalog/hooks/mutations";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputCurrency } from "@/components/ui/input-currency";
import { SimpleEditor } from "@/components/ui/simple-editor";
import { CardSwitch } from "@/components/ui/card-switch";
import { CATEGORY_KINDS } from "@/modules/catalog/constants";
import { eurosInputToCents } from "@/lib/utils/money";

type ProductDefinitionKind = CategoryKind;

interface CreateProductDefinitionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateProductDefinitionDialog({
    open,
    onOpenChange,
}: CreateProductDefinitionDialogProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [categoryDefinitionId, setCategoryDefinitionId] = useState("");
    const [hasVariants, setHasVariants] = useState(false);
    const [price, setPrice] = useState("");
    const [variantTitle, setVariantTitle] = useState("");
    const [variantPrice, setVariantPrice] = useState("");

    const createProductDefinition = useCreateProductDefinition();
    const createProductVariantDefinition = useCreateProductVariantDefinition();

    const { data: categoryDefinitions = [] } = useCategoryDefinitions({
        filter: { managed_by: "organization" },
    });

    const getCurrencyValue = (value: string | React.ChangeEvent<HTMLInputElement>) =>
        typeof value === "string" ? value : value.target.value;

    const selectedCategory = useMemo(
        () => categoryDefinitions.find((category) => category.id === categoryDefinitionId),
        [categoryDefinitionId, categoryDefinitions],
    );

    const isPending =
        createProductDefinition.isPending || createProductVariantDefinition.isPending;

    const handleClose = (nextOpen: boolean) => {
        if (!nextOpen) {
            setTitle("");
            setDescription("");
            setImageUrl("");
            setCategoryDefinitionId("");
            setHasVariants(false);
            setPrice("");
            setVariantTitle("");
            setVariantPrice("");
        }
        onOpenChange(nextOpen);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !categoryDefinitionId) return;

        const resolvedVariantTitle = hasVariants ? variantTitle.trim() : title.trim();
        const resolvedPrice = hasVariants ? variantPrice : price;

        if (!resolvedVariantTitle || eurosInputToCents(resolvedPrice) == null) return;

        try {
            const created = await createProductDefinition.mutateAsync({
                managed_by: "organization",
                category_definition_id: categoryDefinitionId,
                title: title.trim(),
                description: description.trim() || null,
                image_url: imageUrl.trim() || null,
            });

            await createProductVariantDefinition.mutateAsync({
                productDefinitionId: created.product_definition.id,
                input: {
                    title: resolvedVariantTitle,
                    is_default: true,
                    is_active: true,
                    price: {
                        amount: eurosInputToCents(resolvedPrice) ?? 0,
                        managed_by: "organization",
                    },
                },
            });

            handleClose(false);
        } catch (error) {
            console.error("Failed to create product definition", error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <Dialog.Content>
                <Dialog.Header>
                    <Dialog.Title>Produkt erstellen</Dialog.Title>
                    <Dialog.Description>
                        Neue Produktdefinition für den Organisationskatalog anlegen.
                    </Dialog.Description>
                </Dialog.Header>

                <form onSubmit={handleSubmit}>
                    <Dialog.Body>
                        <FieldGroup>
                            <Field>
                                <FieldLabel>Titel</FieldLabel>
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="z.B. Cheeseburger"
                                    autoFocus
                                    disabled={isPending}
                                />
                            </Field>
                            <Field>
                                <FieldLabel>Beschreibung</FieldLabel>
                                <SimpleEditor
                                    value={description}
                                    onChange={setDescription}
                                    placeholder="Produktbeschreibung"
                                />
                            </Field>
                            <Field>
                                <FieldLabel>Kategorie</FieldLabel>
                                <div className="flex flex-wrap gap-2">
                                    {categoryDefinitions.map((category) => {
                                        const kindConfig = CATEGORY_KINDS.find(
                                            (kind) => kind.value === (category.kind as ProductDefinitionKind),
                                        );
                                        return (
                                            <Badge
                                                key={category.id}
                                                variant={categoryDefinitionId === category.id ? "default" : "outline"}
                                                asChild
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => setCategoryDefinitionId(category.id)}
                                                    disabled={isPending}
                                                    className="cursor-pointer gap-1.5 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {kindConfig && <kindConfig.icon className="size-3" />}
                                                    {category.name}
                                                </button>
                                            </Badge>
                                        );
                                    })}
                                </div>
                                {!selectedCategory && (
                                    <p className="text-xs text-muted-foreground">
                                        Kategorie auswählen
                                    </p>
                                )}
                            </Field>
                            <Field>
                                <FieldLabel>Bild-URL</FieldLabel>
                                <Input
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://..."
                                    disabled={isPending}
                                />
                            </Field>
                            <Field>
                                <CardSwitch
                                    title="Dieses Produkt hat Varianten"
                                    checked={hasVariants}
                                    onCheckedChange={setHasVariants}
                                />
                            </Field>
                            {!hasVariants ? (
                                <Field>
                                    <FieldLabel>Preis</FieldLabel>
                                    <InputCurrency
                                        value={price}
                                        onChange={(value) => setPrice(getCurrencyValue(value))}
                                        placeholder="0,00"
                                    />
                                </Field>
                            ) : (
                                <>
                                    <Field>
                                        <FieldLabel>Erste Variante</FieldLabel>
                                        <Input
                                            value={variantTitle}
                                            onChange={(e) => setVariantTitle(e.target.value)}
                                            placeholder="z.B. Standard"
                                            disabled={isPending}
                                        />
                                    </Field>
                                    <Field>
                                        <FieldLabel>Variantenpreis</FieldLabel>
                                        <InputCurrency
                                            value={variantPrice}
                                            onChange={(value) => setVariantPrice(getCurrencyValue(value))}
                                            placeholder="0,00"
                                        />
                                    </Field>
                                </>
                            )}
                        </FieldGroup>
                    </Dialog.Body>

                    <Dialog.Footer>
                        <Button type="button" variant="outline" onClick={() => handleClose(false)} disabled={isPending}>
                            Abbrechen
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                !title.trim()
                                || !categoryDefinitionId
                                || (!hasVariants && eurosInputToCents(price) == null)
                                || (hasVariants && (!variantTitle.trim() || eurosInputToCents(variantPrice) == null))
                                || isPending
                            }
                        >
                            {isPending ? "Wird erstellt..." : "Erstellen"}
                        </Button>
                    </Dialog.Footer>
                </form>
            </Dialog.Content>
        </Dialog>
    );
}
