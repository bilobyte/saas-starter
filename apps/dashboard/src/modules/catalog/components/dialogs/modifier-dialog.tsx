"use client";

import { useEffect } from "react";
import { Loader2, Plus, Trash2, GripVertical } from "lucide-react";
import { z } from "zod";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CardSwitch } from "@/components/ui/card-switch";

import { useCreateModifierGroup, useUpdateModifierGroup } from "@/modules/catalog/hooks/mutations";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";
import { InputCurrency } from "@/components/ui/input-currency";
import { AdminModifierGroup, ModifierGroupCreateInput, ModifierGroupUpdateInput, ManagedBy } from "@starter/types";

// =============================================================================
// SCHEMA
// =============================================================================

const optionSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "Name ist erforderlich"),
    price: z.string().default("0"),
});

const modifierSchema = z.object({
    name: z.string().min(1, "Name ist erforderlich"),
    required: z.boolean().default(false),
    min_select: z.number().min(0).default(0),
    max_select: z.number().nullable().default(null),
    options: z.array(optionSchema).min(1, "Mindestens eine Option ist erforderlich"),
});

type ModifierFormData = z.infer<typeof modifierSchema>;

// =============================================================================
// COMPONENT
// =============================================================================

interface ModifierDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** If provided, dialog opens in edit mode for this group */
    modifierGroup?: AdminModifierGroup;
    /** Scope to use when creating. Defaults to "org". */
    managedBy?: ManagedBy;
    /** Location ID to assign when creating local-scoped modifiers */
    locationId?: string;
}

export function ModifierDialog({ open, onOpenChange, modifierGroup, managedBy = "organization", locationId }: ModifierDialogProps) {
    const isEdit = !!modifierGroup;

    const createMutation = useCreateModifierGroup();
    const updateMutation = useUpdateModifierGroup();

    const form = useForm({
        resolver: zodResolver(modifierSchema) as any,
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

    // Reset form when dialog opens or modifier changes
    useEffect(() => {
        if (open) {
            if (isEdit && modifierGroup) {
                form.reset({
                    name: modifierGroup.name,
                    required: modifierGroup.is_required,
                    min_select: modifierGroup.min_select ?? 0,
                    max_select: modifierGroup.max_select ?? null,
                    options: (modifierGroup.options || []).map((opt) => ({
                        id: opt.id,
                        name: opt.name,
                        price: centsToEurosString(opt.price_adjustment),
                    })),
                } as any);
            } else {
                form.reset({
                    name: "",
                    required: false,
                    min_select: 0,
                    max_select: null,
                    options: [{ name: "", price: "0" }],
                });
            }
        }
    }, [open, isEdit, modifierGroup, form]);

    const handleSubmit = async (values: ModifierFormData) => {
        const optionsData = values.options.map((opt, index) => ({
            ...(opt.id && isEdit ? { id: opt.id } : {}),
            name: opt.name,
            price_adjustment: eurosInputToCents(opt.price) || 0,
            position: String(index),
            is_available: true,
        }));

        if (isEdit && modifierGroup) {
            const input: ModifierGroupUpdateInput = {
                name: values.name,
                is_required: values.required,
                min_select: values.min_select,
                max_select: values.max_select ?? undefined,
                options: optionsData,
            };

            updateMutation.mutate({ id: modifierGroup.id, input }, {
                onSuccess: () => handleClose(),
            });
        } else {
            const input: ModifierGroupCreateInput = {
                name: values.name,
                scope: managedBy,
                is_required: values.required,
                min_select: values.min_select,
                max_select: values.max_select ?? undefined,
                options: optionsData,
                ...(managedBy === "location" && locationId ? { location_id: locationId } : {}),
            };

            createMutation.mutate(input, {
                onSuccess: () => handleClose(),
            });
        }
    };

    const handleClose = () => {
        setTimeout(() => {
            form.reset();
        }, 300);
        onOpenChange(false);
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            handleClose();
        } else {
            onOpenChange(true);
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <Dialog.Content variant="full">
                <Dialog.Header>
                    <Dialog.Title>
                        {isEdit ? "Extra-Gruppe bearbeiten" : "Neue Extra-Gruppe erstellen"}
                    </Dialog.Title>
                </Dialog.Header>

                <Dialog.Body>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleSubmit)} className="max-w-2xl mx-auto space-y-8">
                            {/* General Section */}
                            <section className="space-y-6">
                                <h3 className="text-lg font-semibold">Allgemein</h3>

                                {/* Name */}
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

                                {/* Required Toggle */}
                                <FormField
                                    control={form.control}
                                    name="required"
                                    render={({ field }) => (
                                        <CardSwitch
                                            title="Pflichtauswahl"
                                            description="Kunden müssen eine Option aus dieser Gruppe wählen"
                                            checked={!!field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />

                                {/* Selection Limits */}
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
                                                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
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
                                                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </section>

                            {/* Options Section */}
                            <section className="space-y-6 pt-6 border-t">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">Optionen</h3>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => append({ name: "", price: "0" })}
                                    >
                                        <Plus className="size-4 mr-1" />
                                        Hinzufügen
                                    </Button>
                                </div>

                                {fields.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                                        Noch keine Optionen. Klicke auf &quot;Hinzufügen&quot;.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {fields.map((field, index) => (
                                            <div
                                                key={field.id}
                                                className="flex items-start gap-3 p-3 border rounded-lg bg-muted/20"
                                            >
                                                <div className="flex items-center h-10 text-muted-foreground/40">
                                                    <GripVertical className="size-4" />
                                                </div>
                                                <div className="flex-1 grid grid-cols-12 gap-3">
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
                                                                        <InputCurrency
                                                                            placeholder="Kostenlos"
                                                                            {...field}
                                                                        />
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
                                                    className="text-muted-foreground hover:text-destructive shrink-0"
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

                <Dialog.Footer className="sm:justify-between">
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isSubmitting}
                        >
                            Abbrechen
                        </Button>
                    </div>
                    <Button
                        onClick={form.handleSubmit(handleSubmit)}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Wird gespeichert...
                            </>
                        ) : (
                            isEdit ? "Speichern" : "Erstellen"
                        )}
                    </Button>
                </Dialog.Footer>
            </Dialog.Content>
        </Dialog>
    );
}
