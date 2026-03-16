"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AdminProductDefinition } from "@starter/types";
import { useCategoryDefinitions } from "@/modules/catalog/hooks/queries";
import { useUpdateProductDefinition } from "@/modules/catalog/hooks/mutations";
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
import { SimpleEditor } from "@/components/ui/simple-editor";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface EditProductDefinitionGeneralDrawerProps {
    product: AdminProductDefinition;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const generalFormSchema = z.object({
    title: z.string().trim().min(1, "Titel ist erforderlich"),
    description: z.string().trim().optional(),
    category_definition_id: z.string().min(1, "Kategorie ist erforderlich"),
});

type GeneralFormValues = z.infer<typeof generalFormSchema>;

export function EditProductDefinitionGeneralDrawer({
    product,
    open,
    onOpenChange,
}: EditProductDefinitionGeneralDrawerProps) {
    const updateProductDefinition = useUpdateProductDefinition();
    const { data: categories = [] } = useCategoryDefinitions({
        filter: { managed_by: "organization" },
    });

    const form = useForm<GeneralFormValues>({
        resolver: zodResolver(generalFormSchema),
        defaultValues: {
            title: product.title,
            description: product.description ?? "",
            category_definition_id: product.category_definition_id,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                title: product.title,
                description: product.description ?? "",
                category_definition_id: product.category_definition_id,
            });
        }
    }, [open, product, form]);

    const onSubmit = async (values: GeneralFormValues) => {
        await updateProductDefinition.mutateAsync({
            id: product.id,
            input: {
                title: values.title,
                description: values.description || null,
                category_definition_id: values.category_definition_id,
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
                        Bearbeite die Basisdaten dieser Produktdefinition.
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
                                name="category_definition_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Kategorie</FormLabel>
                                        <FormControl>
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Kategorie wählen" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {categories.map((category) => (
                                                        <SelectItem key={category.id} value={category.id}>
                                                            {category.name}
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
                            <Button type="submit" disabled={updateProductDefinition.isPending}>
                                {updateProductDefinition.isPending && (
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
