"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateCategory } from "@/modules/catalog/hooks/mutations";
import type { AdminCategory, CategoryKind, CategoryVisibility } from "@starter/types";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { CATEGORY_KINDS } from "@/modules/catalog/constants";

interface EditCategoryDrawerProps {
    category: AdminCategory;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const categoryFormSchema = z.object({
    name: z.string().trim().min(1, "Name ist erforderlich"),
    kind: z.enum(["main", "side", "drink", "dessert"]),
    visibility: z.enum(["visible", "hidden"]),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export function EditCategoryDrawer({ category, open, onOpenChange }: EditCategoryDrawerProps) {
    const updateCategory = useUpdateCategory();

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: {
            name: category.name,
            kind: category.kind as CategoryKind,
            visibility: category.visibility as CategoryVisibility,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                name: category.name,
                kind: category.kind as CategoryKind,
                visibility: category.visibility as CategoryVisibility,
            });
        }
    }, [open, category, form]);

    const onSubmit = async (values: CategoryFormValues) => {
        await updateCategory.mutateAsync({
            id: category.id,
            input: {
                name: values.name,
                kind: values.kind,
                visibility: values.visibility,
            },
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Kategorie bearbeiten</Drawer.Title>
                    <Drawer.Description>
                        Bearbeite die Details dieser Kategorie.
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
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Kategoriename" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="kind"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Art</FormLabel>
                                        <FormControl>
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Art wählen" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {CATEGORY_KINDS.map((kind) => (
                                                        <SelectItem key={kind.value} value={kind.value}>
                                                            {kind.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="visibility"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Sichtbarkeit</FormLabel>
                                        <FormControl>
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="visible">Sichtbar</SelectItem>
                                                    <SelectItem value="hidden">Versteckt</SelectItem>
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
                            <Button type="submit" disabled={updateCategory.isPending}>
                                {updateCategory.isPending && (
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
