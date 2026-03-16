"use client";

import { useEffect } from "react";
import { Loader2, Plus, Trash2, GripVertical } from "lucide-react";
import { z } from "zod";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    useCreateModifierDefinition,
    useCreateModifierOptionDefinition,
    useDeleteModifierDefinition,
    useDeleteModifierOptionDefinition,
    useUpdateModifierDefinition,
    useUpdateModifierOptionDefinition,
} from "@/modules/catalog/hooks/mutations";
import type { AdminModifierDefinition } from "@starter/types";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";
import { usePrompt } from "@/hooks/use-prompt";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CardSwitch } from "@/components/ui/card-switch";
import { InputCurrency } from "@/components/ui/input-currency";

const optionSchema = z.object({
    id: z.string().optional(),
    name: z.string().trim().min(1, "Name ist erforderlich"),
    price: z.string().default("0"),
});

const modifierSchema = z.object({
    name: z.string().trim().min(1, "Name ist erforderlich"),
    required: z.boolean().default(false),
    min_select: z.number().min(0).default(0),
    max_select: z.number().nullable().default(null),
    options: z.array(optionSchema).min(1, "Mindestens eine Option ist erforderlich"),
});

type ModifierDefinitionFormData = z.infer<typeof modifierSchema>;
type ModifierDefinitionFormInput = z.input<typeof modifierSchema>;

interface ModifierDefinitionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    modifierDefinition?: AdminModifierDefinition;
}

export function ModifierDefinitionDialog({
    open,
    onOpenChange,
    modifierDefinition,
}: ModifierDefinitionDialogProps) {
    const isEdit = Boolean(modifierDefinition);

    const createModifierDefinition = useCreateModifierDefinition();
    const updateModifierDefinition = useUpdateModifierDefinition();
    const deleteModifierDefinition = useDeleteModifierDefinition();
    const createModifierOptionDefinition = useCreateModifierOptionDefinition();
    const updateModifierOptionDefinition = useUpdateModifierOptionDefinition();
    const deleteModifierOptionDefinition = useDeleteModifierOptionDefinition();
    const prompt = usePrompt();

    const form = useForm<ModifierDefinitionFormInput, unknown, ModifierDefinitionFormData>({
        resolver: zodResolver(modifierSchema),
        defaultValues: {
            name: "",
            required: false,
            min_select: 0,
            max_select: null,
            options: [{ name: "", price: "0" }],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "options",
    });

    useEffect(() => {
        if (!open) return;

        if (modifierDefinition) {
            form.reset({
                name: modifierDefinition.name,
                required: modifierDefinition.is_required,
                min_select: modifierDefinition.min_select ?? 0,
                max_select: modifierDefinition.max_select ?? null,
                options: (modifierDefinition.option_definitions ?? []).map((option) => ({
                    id: option.id,
                    name: option.name,
                    price: centsToEurosString(option.price_adjustment),
                })),
            });
            return;
        }

        form.reset({
            name: "",
            required: false,
            min_select: 0,
            max_select: null,
            options: [{ name: "", price: "0" }],
        });
    }, [open, modifierDefinition, form]);

    const isPending =
        createModifierDefinition.isPending
        || updateModifierDefinition.isPending
        || createModifierOptionDefinition.isPending
        || updateModifierOptionDefinition.isPending
        || deleteModifierOptionDefinition.isPending
        || deleteModifierDefinition.isPending;

    const handleClose = (nextOpen: boolean) => {
        if (!nextOpen) {
            form.reset();
        }
        onOpenChange(nextOpen);
    };

    const handleSubmit = async (values: ModifierDefinitionFormData) => {
        if (!modifierDefinition) {
            const created = await createModifierDefinition.mutateAsync({
                managed_by: "organization",
                name: values.name,
                is_required: values.required,
                min_select: values.min_select,
                max_select: values.max_select ?? undefined,
            });

            const createdModifierDefinition = created.modifier_definition;

            for (const [index, option] of values.options.entries()) {
                await createModifierOptionDefinition.mutateAsync({
                    modifierDefinitionId: createdModifierDefinition.id,
                    input: {
                        modifier_definition_id: createdModifierDefinition.id,
                        name: option.name,
                        price_adjustment: eurosInputToCents(option.price) ?? 0,
                        position: String(index),
                    },
                });
            }

            handleClose(false);
            return;
        }

        await updateModifierDefinition.mutateAsync({
            id: modifierDefinition.id,
            input: {
                name: values.name,
                is_required: values.required,
                min_select: values.min_select,
                max_select: values.max_select ?? undefined,
            },
        });

        const existingOptionIds = new Set(
            (modifierDefinition.option_definitions ?? []).map((option) => option.id),
        );
        const nextOptionIds = new Set(values.options.map((option) => option.id).filter(Boolean) as string[]);

        for (const existingOptionId of existingOptionIds) {
            if (!nextOptionIds.has(existingOptionId)) {
                await deleteModifierOptionDefinition.mutateAsync({
                    modifierDefinitionId: modifierDefinition.id,
                    optionDefinitionId: existingOptionId,
                });
            }
        }

        for (const [index, option] of values.options.entries()) {
            const payload = {
                name: option.name,
                price_adjustment: eurosInputToCents(option.price) ?? 0,
                position: String(index),
            };

            if (option.id) {
                await updateModifierOptionDefinition.mutateAsync({
                    modifierDefinitionId: modifierDefinition.id,
                    optionDefinitionId: option.id,
                    input: payload,
                });
                continue;
            }

            await createModifierOptionDefinition.mutateAsync({
                modifierDefinitionId: modifierDefinition.id,
                input: {
                    modifier_definition_id: modifierDefinition.id,
                    ...payload,
                },
            });
        }

        handleClose(false);
    };

    const handleDelete = async () => {
        if (!modifierDefinition) return;
        const confirmed = await prompt({
            title: "Modifier löschen",
            description: `Du bist dabei "${modifierDefinition.name}" zu löschen. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
            cancelText: "Abbrechen",
            variant: "destructive",
        });

        if (!confirmed) return;

        await deleteModifierDefinition.mutateAsync(modifierDefinition.id);
        handleClose(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <Dialog.Content variant="full">
                <Dialog.Header>
                    <Dialog.Title>
                        {isEdit ? "Modifier bearbeiten" : "Neuen Modifier erstellen"}
                    </Dialog.Title>
                </Dialog.Header>

                <Dialog.Body>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleSubmit)} className="mx-auto max-w-2xl space-y-8">
                            <section className="space-y-6">
                                <h3 className="text-lg font-semibold">Allgemein</h3>

                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Name</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="z.B. Toppings, Beilagen, Saucen"
                                                    {...field}
                                                    autoFocus={!isEdit}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="required"
                                    render={({ field }) => (
                                        <CardSwitch
                                            title="Pflichtauswahl"
                                            description="Kunden müssen eine Option aus dieser Gruppe wählen"
                                            checked={field.value ?? false}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="min_select"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Mindestauswahl</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        {...field}
                                                        onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="max_select"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Maximalauswahl</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        placeholder="Unbegrenzt"
                                                        value={field.value ?? ""}
                                                        onChange={(e) =>
                                                            field.onChange(e.target.value ? parseInt(e.target.value, 10) : null)}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </section>

                            <section className="space-y-6 border-t pt-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">Optionen</h3>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => append({ name: "", price: "0" })}
                                    >
                                        <Plus className="mr-1 size-4" />
                                        Hinzufügen
                                    </Button>
                                </div>

                                {fields.length === 0 ? (
                                    <div className="rounded-lg border-2 border-dashed py-8 text-center text-muted-foreground">
                                        Noch keine Optionen. Klicke auf "Hinzufügen".
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {fields.map((field, index) => (
                                            <div
                                                key={field.id}
                                                className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3"
                                            >
                                                <div className="flex h-10 items-center text-muted-foreground/40">
                                                    <GripVertical className="size-4" />
                                                </div>
                                                <div className="grid flex-1 grid-cols-12 gap-3">
                                                    <div className="col-span-8">
                                                        <FormField
                                                            control={form.control}
                                                            name={`options.${index}.name`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormControl>
                                                                        <Input placeholder="Name (z.B. Käse)" {...field} />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </div>
                                                    <div className="col-span-4">
                                                        <FormField
                                                            control={form.control}
                                                            name={`options.${index}.price`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormControl>
                                                                        <InputCurrency placeholder="Kostenlos" {...field} />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </div>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="shrink-0 text-muted-foreground hover:text-destructive"
                                                    onClick={() => remove(index)}
                                                    disabled={fields.length === 1}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </form>
                    </Form>
                </Dialog.Body>

                <Dialog.Footer>
                    {isEdit && (
                        <Button
                            type="button"
                            variant="destructive"
                            className="mr-auto"
                            disabled={deleteModifierDefinition.isPending}
                            onClick={handleDelete}
                        >
                            {deleteModifierDefinition.isPending && (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            )}
                            Löschen
                        </Button>
                    )}
                    <Button type="button" variant="outline" onClick={() => handleClose(false)} disabled={isPending}>
                        Abbrechen
                    </Button>
                    <Button type="button" onClick={form.handleSubmit(handleSubmit)} disabled={isPending}>
                        {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                        {isEdit ? "Speichern" : "Erstellen"}
                    </Button>
                </Dialog.Footer>
            </Dialog.Content>
        </Dialog>
    );
}
