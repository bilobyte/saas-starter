"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateTag } from "@/modules/catalog/hooks/mutations";
import type { AdminTag } from "@starter/types";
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

interface EditTagDrawerProps {
    tag: AdminTag;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const tagFormSchema = z.object({
    name: z.string().trim().min(1, "Name ist erforderlich"),
});

type TagFormValues = z.infer<typeof tagFormSchema>;

export function EditTagDrawer({ tag, open, onOpenChange }: EditTagDrawerProps) {
    const updateTag = useUpdateTag();

    const form = useForm<TagFormValues>({
        resolver: zodResolver(tagFormSchema),
        defaultValues: {
            name: tag.name,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                name: tag.name,
            });
        }
    }, [open, tag, form]);

    const onSubmit = async (values: TagFormValues) => {
        await updateTag.mutateAsync({
            id: tag.id,
            input: {
                name: values.name,
            },
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Tag bearbeiten</Drawer.Title>
                    <Drawer.Description>
                        Bearbeite die Details dieses Tags.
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
                                            <Input placeholder="Tag-Name" {...field} />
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
                            <Button type="submit" disabled={updateTag.isPending}>
                                {updateTag.isPending && (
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
