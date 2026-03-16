"use client";

import { useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import type { AdminProduct, AdminProductVariant } from "@starter/types";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { InputCurrency } from "@/components/ui/input-currency";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";
import { CardCheckbox } from "@/components/ui/card-checkbox";
import { useCreateProductVariant, useUpdateProductVariant } from "@/modules/catalog/hooks/mutations";

const createSchema = z.object({
    title: z.string().trim().min(1, "Titel ist erforderlich"),
    price: z.string().min(1, "Preis ist erforderlich"),
    is_default: z.boolean(),
    is_active: z.boolean(),
    sku: z.string().trim().optional(),
});

const updateSchema = z.object({
    title: z.string().trim().optional(),
    price: z.string().optional(),
    is_default: z.boolean(),
    is_active: z.boolean(),
    sku: z.string().trim().optional(),
});

type CreateFormValues = z.infer<typeof createSchema>;
type UpdateFormValues = z.infer<typeof updateSchema>;
type FormValues = CreateFormValues | UpdateFormValues;

interface LocationVariantDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: AdminProduct;
    variant?: AdminProductVariant;
}

export function VariantDrawer({
    open,
    onOpenChange,
    product,
    variant,
}: LocationVariantDrawerProps) {
    const createVariant = useCreateProductVariant();
    const updateVariant = useUpdateProductVariant();
    const isEdit = Boolean(variant);

    const form = useForm<FormValues>({
        resolver: zodResolver(isEdit ? updateSchema : createSchema),
        defaultValues: {
            title: variant?.title ?? "",
            price: variant?.base_price ? centsToEurosString(variant.base_price.amount) : "",
            is_default: variant?.is_default ?? false,
            is_active: variant?.is_active ?? true,
            sku: variant?.sku ?? "",
        },
    });

    useEffect(() => {
        if (!open) return;

        form.reset({
            title: variant?.title ?? "",
            price: variant?.base_price ? centsToEurosString(variant.base_price.amount) : "",
            is_default: variant?.is_default ?? false,
            is_active: variant?.is_active ?? true,
            sku: variant?.sku ?? "",
        });
    }, [open, variant, form]);

    const isPending = createVariant.isPending || updateVariant.isPending;

    const onSubmit = async (values: FormValues) => {
        if (!isEdit) {
            const amount = eurosInputToCents(values.price ?? "");
            if (amount === null) return;

            await createVariant.mutateAsync({
                productId: product.id,
                input: {
                    product_id: product.id,
                    managed_by: "location",
                    title: values.title ?? "",
                    is_default: values.is_default,
                    is_active: values.is_active,
                    sku: values.sku || null,
                    base_price: {
                        amount,
                        managed_by: "location",
                        location_id: product.location_id,
                    },
                },
            });
        } else if (variant) {
            await updateVariant.mutateAsync({
                productId: product.id,
                variantId: variant.id,
                input: {
                    title: variant.title,
                    is_default: values.is_default,
                    is_active: values.is_active,
                    sku: values.sku || null,
                    base_price: {
                        amount: variant.base_price.amount,
                    },
                },
            });
        }

        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>{isEdit ? "Variante bearbeiten" : "Variante erstellen"}</Drawer.Title>
                    <Drawer.Description>
                        {isEdit
                            ? "Bearbeite Status und SKU dieser lokalen Variante."
                            : "Lege eine neue Variante für dieses lokale Produkt an."}
                    </Drawer.Description>
                </Drawer.Header>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                        <Drawer.Body className="space-y-6">
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Titel</FormLabel>
                                        <FormControl>
                                            <Input
                                                autoFocus
                                                placeholder="z.B. Klein, Groß"
                                                {...field}
                                                disabled={isEdit}
                                            />
                                        </FormControl>
                                        {isEdit && (
                                            <p className="text-xs text-muted-foreground">
                                                Der Variantenname wird derzeit über die Definition verwaltet.
                                            </p>
                                        )}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {!isEdit && (
                                <FormField
                                    control={form.control}
                                    name="price"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Preis (€)</FormLabel>
                                            <FormControl>
                                                <InputCurrency {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}

                            <FormField
                                control={form.control}
                                name="sku"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>SKU</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Optional" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="is_active"
                                render={({ field }) => (
                                    <FormItem>
                                        <CardCheckbox
                                            title="Variante aktiv"
                                            description="Inaktive Varianten werden im Standortmenü nicht angeboten."
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="is_default"
                                render={({ field }) => (
                                    <FormItem>
                                        <CardCheckbox
                                            title="Standardvariante"
                                            description="Diese Variante wird standardmäßig vorausgewählt."
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormItem>
                                )}
                            />
                        </Drawer.Body>

                        <Drawer.Footer>
                            <Drawer.Close asChild>
                                <Button variant="outline" type="button">
                                    Abbrechen
                                </Button>
                            </Drawer.Close>
                            <Button type="submit" disabled={isPending}>
                                {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                                {isEdit ? "Speichern" : "Erstellen"}
                            </Button>
                        </Drawer.Footer>
                    </form>
                </Form>
            </Drawer.Content>
        </Drawer>
    );
}
