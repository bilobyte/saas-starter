"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateProduct } from "@/modules/catalog/hooks/mutations";
import type { AdminProduct, ProductStatus } from "@starter/types";
import { PRODUCT_STATUS_BADGE_CONFIG } from "@/modules/catalog/constants";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { SimpleEditor } from "@/components/ui/simple-editor";
import { CategorySelect } from "@/modules/catalog/components/category-select";

interface EditGeneralDrawerProps {
    product: AdminProduct;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const generalFormSchema = z.object({
    title: z.string().trim().min(1, "Titel ist erforderlich"),
    description: z.string().trim().optional(),
    category_id: z.string().min(1, "Kategorie ist erforderlich"),
    status: z.enum(["draft", "published", "proposed", "rejected"]),
});

type GeneralFormValues = z.infer<typeof generalFormSchema>;

const PRODUCT_STATUS_OPTIONS: ProductStatus[] = ["draft", "published", "proposed", "rejected"];

export function EditGeneralDrawer({ product, open, onOpenChange }: EditGeneralDrawerProps) {
    const updateProduct = useUpdateProduct();

    const form = useForm<GeneralFormValues>({
        resolver: zodResolver(generalFormSchema),
        defaultValues: {
            title: product.title,
            description: product.description ?? "",
            category_id: product.category_id,
            status: product.status,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                title: product.title,
                description: product.description ?? "",
                category_id: product.category_id,
                status: product.status,
            });
        }
    }, [open, product, form]);

    const onSubmit = async (values: GeneralFormValues) => {
        await updateProduct.mutateAsync({
            id: product.id,
            input: {
                title: values.title,
                description: values.description || undefined,
                category_id: values.category_id,
                status: values.status,
            },
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Allgemein bearbeiten</Drawer.Title>
                    <Drawer.Description>
                        Bearbeite die Basisdaten dieses Produkts.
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
                                            <Input placeholder="Produkttitel" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Beschreibung</FormLabel>
                                        <FormControl>
                                            <SimpleEditor
                                                value={field.value ?? ""}
                                                onChange={field.onChange}
                                                placeholder="Produktbeschreibung"
                                            />
                                        </FormControl>
                                        <FormMessage />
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
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="status"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <FormControl>
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Status wählen" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {PRODUCT_STATUS_OPTIONS.map((status) => (
                                                        <SelectItem key={status} value={status}>
                                                            {PRODUCT_STATUS_BADGE_CONFIG[status].label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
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
                            <Button type="submit" disabled={updateProduct.isPending}>
                                {updateProduct.isPending && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}
                                Speichern
                            </Button>
                        </Drawer.Footer>
                    </form>
                </Form>
            </Drawer.Content>
        </Drawer>
    );
}
