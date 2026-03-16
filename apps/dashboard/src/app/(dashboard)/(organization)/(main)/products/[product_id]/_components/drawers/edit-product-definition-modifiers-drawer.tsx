"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AdminProductDefinition } from "@starter/types";
import { useModifierDefinitions } from "@/modules/catalog/hooks/queries";
import { useSyncProductDefinitionModifiers } from "@/modules/catalog/hooks/mutations";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import {
    Form,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Drawer } from "@/components/ui/drawer";
import { Checkbox } from "@/components/ui/checkbox";

interface EditProductDefinitionModifiersDrawerProps {
    product: AdminProductDefinition;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const modifiersFormSchema = z.object({
    modifier_definition_ids: z.array(z.string()),
});

type ModifiersFormValues = z.infer<typeof modifiersFormSchema>;

export function EditProductDefinitionModifiersDrawer({
    product,
    open,
    onOpenChange,
}: EditProductDefinitionModifiersDrawerProps) {
    const syncModifiers = useSyncProductDefinitionModifiers();
    const { data: allModifierDefinitions = [] } = useModifierDefinitions({
        filter: { managed_by: "organization" },
    });

    const currentModifierIds = useMemo(() => {
        return (product.modifier_definitions ?? []).map((modifier) => modifier.id);
    }, [product]);

    const form = useForm<ModifiersFormValues>({
        resolver: zodResolver(modifiersFormSchema),
        defaultValues: {
            modifier_definition_ids: currentModifierIds,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({ modifier_definition_ids: currentModifierIds });
        }
    }, [open, currentModifierIds, form]);

    const onSubmit = async (values: ModifiersFormValues) => {
        await syncModifiers.mutateAsync({
            id: product.id,
            input: { modifier_definition_ids: values.modifier_definition_ids },
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Extras bearbeiten</Drawer.Title>
                    <Drawer.Description>
                        Wähle die Modifier-Definitionen für diese Produktdefinition.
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
                                name="modifier_definition_ids"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Modifier-Definitionen</FormLabel>
                                        <div className="space-y-2">
                                            {allModifierDefinitions.map((modifier) => (
                                                <label
                                                    key={modifier.id}
                                                    className="flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 transition-colors hover:bg-muted/50"
                                                >
                                                    <Checkbox
                                                        checked={field.value.includes(modifier.id)}
                                                        onCheckedChange={(checked) => {
                                                            if (checked) {
                                                                field.onChange([...field.value, modifier.id]);
                                                            } else {
                                                                field.onChange(
                                                                    field.value.filter((id) => id !== modifier.id),
                                                                );
                                                            }
                                                        }}
                                                    />
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-medium">{modifier.name}</div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {modifier.option_definitions?.length ?? 0} Optionen
                                                        </div>
                                                    </div>
                                                </label>
                                            ))}
                                            {allModifierDefinitions.length === 0 && (
                                                <p className="text-sm text-muted-foreground">
                                                    Keine Modifier-Definitionen verfügbar.
                                                </p>
                                            )}
                                        </div>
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
                            <Button type="submit" disabled={syncModifiers.isPending}>
                                {syncModifiers.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                                Speichern
                            </Button>
                        </Drawer.Footer>
                    </form>
                </Form>
            </Drawer.Content>
        </Drawer>
    );
}
