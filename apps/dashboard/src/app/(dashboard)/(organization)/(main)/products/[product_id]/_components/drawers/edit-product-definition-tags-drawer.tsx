"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AdminProductDefinition } from "@starter/types";
import { useSyncProductDefinitionTags } from "@/modules/catalog/hooks/mutations";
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
import { TagsSelect } from "@/modules/catalog/components/tags-select";

interface EditProductDefinitionTagsDrawerProps {
    product: AdminProductDefinition;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const tagsFormSchema = z.object({
    tag_ids: z.array(z.string()),
});

type TagsFormValues = z.infer<typeof tagsFormSchema>;

export function EditProductDefinitionTagsDrawer({
    product,
    open,
    onOpenChange,
}: EditProductDefinitionTagsDrawerProps) {
    const syncTags = useSyncProductDefinitionTags();

    const currentTagIds = useMemo(() => {
        return (product.tags ?? []).map((tag) => tag.id);
    }, [product]);

    const form = useForm<TagsFormValues>({
        resolver: zodResolver(tagsFormSchema),
        defaultValues: {
            tag_ids: currentTagIds,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({ tag_ids: currentTagIds });
        }
    }, [open, currentTagIds, form]);

    const onSubmit = async (values: TagsFormValues) => {
        await syncTags.mutateAsync({
            id: product.id,
            input: { tag_ids: values.tag_ids },
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Tags bearbeiten</Drawer.Title>
                    <Drawer.Description>
                        Wähle die Tags für diese Produktdefinition.
                    </Drawer.Description>
                </Drawer.Header>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex flex-1 flex-col overflow-hidden"
                    >
                        <Drawer.Body className="space-y-3">
                            <FormField
                                control={form.control}
                                name="tag_ids"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tags</FormLabel>
                                        <FormControl>
                                            <TagsSelect
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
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
                            <Button type="submit" disabled={syncTags.isPending}>
                                {syncTags.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                                Speichern
                            </Button>
                        </Drawer.Footer>
                    </form>
                </Form>
            </Drawer.Content>
        </Drawer>
    );
}
