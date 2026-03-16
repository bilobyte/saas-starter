"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateBundle } from "@/modules/catalog/hooks/mutations";
import type { AdminBundle } from "@starter/types";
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
import { Textarea } from "@/components/ui/textarea";
import { CardSwitch } from "@/components/ui/card-switch";

interface EditGeneralDrawerProps {
    bundle: AdminBundle;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const generalFormSchema = z.object({
    name: z.string().trim().min(1, "Name ist erforderlich"),
    description: z.string().trim().optional(),
    is_active: z.boolean().default(true),
});

type GeneralFormValues = z.infer<typeof generalFormSchema>;

export function EditGeneralDrawer({ bundle, open, onOpenChange }: EditGeneralDrawerProps) {
    const updateBundle = useUpdateBundle();

    const form = useForm<GeneralFormValues>({
        resolver: zodResolver(generalFormSchema) as any,
        defaultValues: {
            name: bundle.name,
            description: bundle.description ?? "",
            is_active: bundle.is_active,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                name: bundle.name,
                description: bundle.description ?? "",
                is_active: bundle.is_active,
            });
        }
    }, [open, bundle, form]);

    const onSubmit = async (values: GeneralFormValues) => {
        await updateBundle.mutateAsync({
            id: bundle.id,
            input: {
                name: values.name,
                description: values.description || null,
                is_active: values.is_active,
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
                        Bearbeite die Basisdaten dieses Menüs.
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
                                            <Input placeholder="Menüname" {...field} />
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
                                            <Textarea
                                                placeholder="Optionale Beschreibung..."
                                                className="resize-none"
                                                rows={3}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="is_active"
                                render={({ field }) => (
                                    <CardSwitch
                                        title="Aktiv"
                                        description="Menü ist für Kunden sichtbar und bestellbar"
                                        checked={!!field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </Drawer.Body>

                        <Drawer.Footer>
                            <Drawer.Close asChild>
                                <Button variant="outline" type="button">
                                    Abbrechen
                                </Button>
                            </Drawer.Close>
                            <Button type="submit" disabled={updateBundle.isPending}>
                                {updateBundle.isPending && (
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
