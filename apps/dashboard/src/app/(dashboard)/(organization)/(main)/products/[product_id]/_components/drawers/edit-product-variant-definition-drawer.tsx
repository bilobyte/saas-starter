"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    useCreateProductVariantDefinition,
    useDeleteProductVariantDefinition,
    useUpdateProductVariantDefinition,
} from "@/modules/catalog/hooks/mutations";
import type { AdminProductVariantDefinition } from "@starter/types";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";
import { InputCurrency } from "@/components/ui/input-currency";
import { usePrompt } from "@/hooks/use-prompt";
import { CardCheckbox } from "@/components/ui/card-checkbox";

interface EditProductVariantDefinitionDrawerProps {
    productDefinitionId: string;
    variant?: AdminProductVariantDefinition;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const variantFormSchema = z.object({
    title: z.string().trim().min(1, "Titel ist erforderlich"),
    price: z.string().min(1, "Preis ist erforderlich"),
    is_default: z.boolean(),
    is_active: z.boolean(),
});

type VariantFormValues = z.infer<typeof variantFormSchema>;

export function EditProductVariantDefinitionDrawer({
    productDefinitionId,
    variant,
    open,
    onOpenChange,
}: EditProductVariantDefinitionDrawerProps) {
    const isEdit = Boolean(variant);
    const createVariantDefinition = useCreateProductVariantDefinition();
    const updateVariantDefinition = useUpdateProductVariantDefinition();
    const deleteVariantDefinition = useDeleteProductVariantDefinition();
    const prompt = usePrompt();

    const form = useForm<VariantFormValues>({
        resolver: zodResolver(variantFormSchema),
        defaultValues: {
            title: variant?.title ?? "",
            price: variant?.price ? centsToEurosString(variant.price.amount) : "",
            is_default: variant?.is_default ?? false,
            is_active: variant?.is_active ?? true,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                title: variant?.title ?? "",
                price: variant?.price ? centsToEurosString(variant.price.amount) : "",
                is_default: variant?.is_default ?? false,
                is_active: variant?.is_active ?? true,
            });
        }
    }, [open, variant, form]);

    const isPending = createVariantDefinition.isPending || updateVariantDefinition.isPending;

    const onSubmit = async (values: VariantFormValues) => {
        const amount = eurosInputToCents(values.price);
        if (amount == null) return;

        if (isEdit && variant) {
            await updateVariantDefinition.mutateAsync({
                productDefinitionId,
                variantDefinitionId: variant.id,
                input: {
                    title: values.title,
                    is_default: values.is_default,
                    is_active: values.is_active,
                    price: { amount },
                },
            });
        } else {
            await createVariantDefinition.mutateAsync({
                productDefinitionId,
                input: {
                    title: values.title,
                    is_default: values.is_default,
                    is_active: values.is_active,
                    price: {
                        amount,
                        managed_by: "organization",
                    },
                },
            });
        }

        onOpenChange(false);
    };

    const handleDelete = async () => {
        if (!variant) return;
        const confirmed = await prompt({
            title: "Variante löschen",
            description: "Bist du sicher, dass du diese Variantendefinition löschen möchtest?",
            confirmText: "Löschen",
            cancelText: "Abbrechen",
        });

        if (!confirmed) return;

        await deleteVariantDefinition.mutateAsync({
            productDefinitionId,
            variantDefinitionId: variant.id,
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>
                        {isEdit ? "Variante bearbeiten" : "Neue Variante"}
                    </Drawer.Title>
                    <Drawer.Description>
                        {isEdit
                            ? "Bearbeite die Details dieser Variantendefinition."
                            : "Erstelle eine neue Variantendefinition für dieses Produkt."}
                    </Drawer.Description>
                </Drawer.Header>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex flex-1 flex-col overflow-hidden"
                    >
                        <Drawer.Body className="space-y-6">
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Titel</FormLabel>
                                        <FormControl>
                                            <Input autoFocus placeholder="z.B. Klein, Groß" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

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

                            <FormField
                                control={form.control}
                                name="is_default"
                                render={({ field }) => (
                                    <FormItem>
                                        <CardCheckbox
                                            title="Standardvariante"
                                            disabled={variant?.is_default}
                                            description="Diese Variante wird standardmäßig verwendet."
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="is_active"
                                render={({ field }) => (
                                    <FormItem>
                                        <CardCheckbox
                                            title="Aktiv"
                                            disabled={variant?.is_default}
                                            description="Inaktive Varianten werden im Katalog nicht angeboten."
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormItem>
                                )}
                            />
                        </Drawer.Body>

                        <Drawer.Footer>
                            {isEdit && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="mr-auto"
                                    disabled={deleteVariantDefinition.isPending}
                                    onClick={handleDelete}
                                >
                                    {deleteVariantDefinition.isPending ? (
                                        <Loader2 className="size-4 animate-spin" />
                                    ) : (
                                        <Trash2 className="size-4" />
                                    )}
                                </Button>
                            )}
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
